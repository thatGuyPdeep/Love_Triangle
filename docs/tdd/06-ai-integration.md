# TDD Chapter 6: AI Integration Layer

## 6.1 Provider Abstraction

```typescript
interface LLMProvider {
  complete<T>(request: LLMRequest): Promise<LLMResponse<T>>;
  stream?(request: LLMRequest): AsyncIterable<string>;
}

interface LLMRequest {
  model: string;
  messages: Message[];
  schema?: JSONSchema;      // structured output
  temperature: number;
  maxTokens: number;
  metadata: { callSite: string; characterId?: string };
}
```

Implementations: `OpenAIProvider`, `AnthropicProvider`, `MockProvider`.

## 6.2 Call Sites

| Call Site | Input | Output Schema |
|-----------|-------|---------------|
| `PlayerIntentParser` | Raw player text + scenario context | `PlayerIntent` |
| `DialogueGenerator` | Character bundle + conversation state | `{ line, nonVerbal?, intent }` |
| `MemorySummarizer` | Event record | `{ summary: string }` |
| `HistoryCompressor` | Interaction list | `{ paragraph: string }` |
| `DramaSummaryGenerator` | Event log export | `{ title, body, bullets[] }` |
| `InnerMonologueGenerator` | Decision context (dev/optional) | `{ thought: string }` |

## 6.3 Context Bundle (Dialogue)

Immutable snapshot passed to LLM:

```typescript
interface DialogueContextBundle {
  character: {
    identity: IdentitySnapshot;
    personality: PersonalitySnapshot;
    mood: MoodSnapshot;
    voiceProfile: VoiceProfile;
  };
  recalledMemories: MemoryRecallItem[];  // max 5
  knownFacts: KnowledgeFact[];           // topic-filtered, max 8
  relationshipToListener: EdgeSnapshot;
  listener: IdentitySnapshot;
  location: LocationSnapshot;
  conversationTopic: string;
  prohibitedClaims: string[];  // facts NOT known — explicit negative prompt
  scenarioTone: string;
}
```

Built by `ContextAssembler` — **read-only** query of WorldState.

## 6.4 Structured Output Enforcement

Use Zod + JSON mode:

```typescript
const DialogueOutputSchema = z.object({
  line: z.string().max(500),
  nonVerbal: z.string().max(100).optional(),
  deceptiveIntent: z.boolean().optional(),
});
```

Parse failure → retry once with repair prompt → fallback template line.

## 6.5 Moderation Pipeline

```
LLM output → ModerationService → pass/block/regenerate
```

Block categories: hate, harassment, sexual/minors, self-harm.

Log blocked outputs for review — never show to player.

## 6.6 Cost Control

| Strategy | Implementation |
|----------|----------------|
| Model tiering | Haiku/mini for NPC-NPC; Sonnet for player-facing |
| Batching | Combine memory summaries offline tick |
| Caching | Hash stable prompts |
| Token budget | Hard cap per session; graceful degradation |
| Skip LLM | Template fallbacks for low-importance ambient chatter |

## 6.7 Prompt Template System

Templates in `src/ai/prompts/` as `.ts` files exporting builder functions.

Version prompts with `PROMPT_VERSION` constant for cache invalidation.

## 6.8 No State in Prompts

Prompts include **character belief**, not ground truth:

```
WRONG: "Jake secretly has debt (truth)"
RIGHT: "You suspect Jake hides financial trouble (confidence 0.4)"
```

Ground truth only in dev debug calls.

## 6.9 Edge Function Proxy

Production: client calls Supabase Edge Function → LLM API.

- Hides API keys
- Rate limits per user
- Logs callSite metrics

## 6.10 Testing AI Layer

- `MockProvider` returns fixtures
- Snapshot tests on `ContextAssembler` output
- Contract tests on Zod schemas
- Separate nightly integration tests hitting real LLM (CI optional)

## 6.11 Inner Monologue (Optional Feature)

Post-MVP: player can peek character thoughts.

Uses same bundle + `InnerMonologueGenerator` — never adds new facts.
