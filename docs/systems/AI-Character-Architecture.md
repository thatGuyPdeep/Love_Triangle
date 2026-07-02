# AI Character Architecture

**Project:** Project Chimera  
**Version:** 1.0  
**Status:** Preproduction Specification  

---

## 1. Purpose

This document defines how AI (LLM) integrates with the social simulation engine. It is the **contract** between deterministic simulation and generative expression.

**Cardinal rule:** The LLM is a **stateless reasoning and language layer**. It never owns, mutates, or authoritatively declares game state.

---

## 2. Architectural Position

```
┌─────────────────────────────────────────────────────────┐
│                  SIMULATION (owns truth)                 │
│  WorldState │ Events │ Relationships │ Memory │ Knowledge│
└───────────────────────────┬─────────────────────────────┘
                            │ read-only context bundles
                            ▼
┌─────────────────────────────────────────────────────────┐
│                   AI LAYER (expression)                  │
│  ContextAssembler → LLMProvider → OutputValidator        │
└───────────────────────────┬─────────────────────────────┘
                            │ validated outputs only
                            ▼
┌─────────────────────────────────────────────────────────┐
│              SIMULATION (applies outputs)                │
│  DialogueSystem │ MemorySummarizerSystem │ RecapBuilder  │
└─────────────────────────────────────────────────────────┘
```

---

## 3. AI Pipeline Stages

### Stage 1: Context Assembly (Deterministic)

`ContextAssembler` queries WorldState and builds a **minimal, character-subjective** bundle.

**Inputs:**
- Character ID
- Call site (dialogue, memory summary, recap)
- Topic filters
- Conversation session ID (if applicable)

**Outputs:**
- `DialogueContextBundle` or equivalent
- Explicit `prohibitedClaims[]` — facts character does NOT know

**Rules:**
- Max 5 recalled memories (ranked by recall algorithm)
- Max 8 knowledge facts (topic-filtered)
- No ground-truth secrets unless character knows them
- Include personality, mood, relationship to listener, voice profile

### Stage 2: Prompt Construction

`PromptBuilder` composes messages:

```typescript
interface PromptMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}
```

**System message sections (fixed order):**

1. **Role** — Who you are (character identity)
2. **Voice** — Speech patterns, vocabulary level, verbal tics
3. **Psychology** — Personality modifiers affecting speech
4. **Constraints** — Hard rules (never reveal unknown facts, stay in character)
5. **Knowledge boundary** — JSON of allowed beliefs + prohibited claims
6. **Situation** — Location, mood, relationship context

**User message:** Task-specific instruction + structured JSON context

### Stage 3: LLM Invocation

Via `LLMProvider.complete<T>()` with:
- `temperature`: 0.7 dialogue production, 0 regression tests
- `schema`: JSON schema / Zod equivalent
- `maxTokens`: capped per call site
- `metadata.callSite`: logging

### Stage 4: Output Validation

`OutputValidator`:

1. Parse JSON against Zod schema
2. Run `ClaimScanner` — detect factual claims not in bundle
3. Run `ModerationService`
4. If deceptive dialogue flagged, attach `deceptiveIntent` for simulation (does not auto-apply belief changes)

**On failure:** Retry once → fallback template → log error

### Stage 5: Simulation Application

Only designated systems apply results:

| Output | Applied By |
|--------|------------|
| Dialogue line | `InteractionResolutionSystem` |
| Memory summary text | `MemoryEncodingSystem` |
| Drama recap | `SessionEndService` (no sim mutation) |
| Player intent | `PlayerActionQueueSystem` |

---

## 4. Character Voice Profile

```typescript
interface VoiceProfile {
  vocabularyLevel: 'simple' | 'average' | 'articulate';
  sentenceLength: 'short' | 'mixed' | 'long';
  humorStyle?: 'dry' | 'warm' | 'sarcastic' | 'none';
  verbalTics?: string[];       // "look,", "honestly,"
  forbiddenPhrases?: string[]; // break immersion
  sampleLines: string[];       // few-shot in prompt
  emotionalExpressiveness: number; // 0-1
}
```

Defined per character in scenario manifest — not hardcoded.

---

## 5. Decision vs Expression Split

### Autonomous Decisions (Prefer Deterministic)

Character **choices** (who to talk to, whether to lie, whether to confess) scored by:

```
DecisionEngine.score(action) =
  goalAlignment * w1 +
  personalityBias * w2 +
  emotionModifier * w3 -
  riskPenalty * w4
```

LLM optional for tie-breaking or `planning` call site — output is **proposed action**, simulation validates.

### Expression (LLM Primary)

Once action selected (`speak`, `confess`, `deflect`), LLM generates **how** character says it.

---

## 6. Dialogue Turn Protocol

```
1. Simulation creates ConversationTurn slot
2. ContextAssembler builds bundle for speaker
3. LLM returns { line, nonVerbal?, deceptiveIntent? }
4. Simulation emits conversation.utterance event
5. Listeners run PerceptionSystem
6. Listeners may generate responses (next turn)
```

**Turn constraints in prompt:**
- Max 500 characters per line
- Must respond to previous utterance topic
- Must not resolve plot unilaterally (can't say "I break up with you" unless RelationshipSystem flagged `breakup_pending`)

---

## 7. Inner Monologue (Optional Module)

When enabled:

- Read-only insight for player
- Generated from same bundle + `InnerMonologueGenerator`
- **Must not introduce facts** — prompt explicitly forbids new revelations
- Does not affect simulation state

---

## 8. Player Intent Parsing

Separate pipeline from character dialogue:

```
Player text → IntentParser (LLM or hybrid rules)
           → PlayerIntent JSON
           → PlayerActionQueueSystem validates
```

Parser context includes:
- Player knowledge ledger (what player could plausibly reference)
- Available characters
- Recent events player witnessed

Parser **does not** execute actions.

---

## 9. Memory Summary Generation

When `MemoryEncodingSystem` creates record:

1. Event facts assembled (ground truth JSON)
2. LLM generates `summary` string from **character perspective**
3. Summary stored on memory record
4. If LLM adds facts not in event → reject and use template summary

One call per memory — cached by event ID.

---

## 10. Drama Summary Generation

Post-session only:

**Input:** Exported event log (sanitized), relationship deltas, character one-liners

**Output:**
```typescript
interface DramaSummary {
  title: string;
  body: string;
  keyMoments: string[];
  tags: string[];
}
```

Omni-scient narrator allowed **here only** — outside simulation.

---

## 11. Prompt Versioning

```typescript
const PROMPT_VERSION = '1.0.0';

interface PromptMetadata {
  version: string;
  callSite: string;
  scenarioId: string;
}
```

Logged with every call. Cache keys include version.

---

## 12. Claim Scanner (Anti-Hallucination)

Heuristic + optional small LLM audit:

Extract proper nouns and factual assertions from output.

Compare against `allowedFacts` and `prohibitedClaims`.

Violations → regenerate or strip offending clause.

Examples of blocked generations:

- Character mentions secret they don't know
- Character references event they didn't witness (not in memories)

---

## 13. Deception Handling

When `deceptiveIntent: true`:

- Simulation creates `StatementIntent` with `isDeceptive: true`
- Listeners evaluate separately from honest speech
- LLM does **not** decide if deception succeeds

---

## 14. Model Selection Policy

| Call Site | Model Tier | Rationale |
|-----------|------------|-----------|
| NPC-NPC ambient | Fast/cheap | Volume |
| Player-facing dialogue | Quality | Player attention |
| Player intent parse | Fast | Latency |
| Memory summary | Fast | Volume |
| Drama recap | Quality | Shareability |

Configurable via `ai/config.ts`.

---

## 15. Error & Fallback Behavior

| Failure | Fallback |
|---------|----------|
| LLM timeout | "..." + retry next tick |
| Parse error | Generic line from template pool |
| Moderation block | Character "stops talking" + awkward pause event |
| Rate limit | Queue + slow sim indicator |

Never crash simulation loop.

---

## 16. Testing Requirements

- [ ] MockProvider covers all call sites
- [ ] ClaimScanner unit tests with violation cases
- [ ] ContextAssembler snapshots per character/scenario
- [ ] No ground truth in character dialogue prompts (automated lint)
- [ ] Schema validation 100% on paths

---

## 17. Module Map

```
src/ai/
├── prompts/
│   ├── buildDialoguePrompt.ts
│   ├── buildIntentPrompt.ts
│   └── buildRecapPrompt.ts
├── dialogue/
│   ├── DialoguePipeline.ts
│   ├── ContextAssembler.ts
│   └── OutputValidator.ts
├── planning/
│   └── DecisionAssist.ts          # optional LLM tie-break
├── memory/
│   └── MemorySummaryGenerator.ts
├── reasoning/
│   └── InnerMonologueGenerator.ts
├── moderation/
│   └── ModerationService.ts
├── providers/
│   ├── LLMProvider.ts
│   ├── OpenAIProvider.ts
│   └── MockProvider.ts
└── index.ts
```

Each file < 300 lines.

---

## 18. Related Documents

- [Simulation Rules](./Simulation-Rules.md)
- [Memory System](./Memory-System.md)
- [TDD Chapter 6](../tdd/06-ai-integration.md)
