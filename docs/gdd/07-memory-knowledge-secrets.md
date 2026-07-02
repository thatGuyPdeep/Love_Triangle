# Chapter 7: Memory, Knowledge & Secrets

## 7.1 Memory Types

| Type | Description | Decay |
|------|-------------|-------|
| **Episodic** | Specific event: who, what, when, where, emotion | Fast unless high importance |
| **Semantic** | Generalized belief: "Jake is unreliable" | Slow |
| **Prospective** | Intended future action: "I will confront Emma" | Expires on completion |
| **Flashbulb** | Traumatic or peak emotional moment | Very slow decay |

## 7.2 Memory Record Schema (Conceptual)

```typescript
interface MemoryRecord {
  id: string;
  characterId: string;
  episodeRef: EventId;
  summary: string;              // LLM-generated once, stored
  participants: CharacterId[];
  locationId: string;
  gameTime: GameTime;
  emotionalTag: EmotionTag;
  importance: number;           // 0-1, calc from emotion + values
  confidence: number;           // degrades over time
  valence: number;              // -1 to 1
  source: 'experienced' | 'told' | 'overheard' | 'inferred';
  relatedMemoryIds: string[];
}
```

## 7.3 Encoding Pipeline

When event occurs:

1. **Salience filter** — not everything becomes memory
2. **Importance calculator** — personality-weighted
3. **Summary generator** — single LLM call, cached text
4. **Storage** — append to character memory store
5. **Consolidation** (sleep tick) — episodic → semantic promotion possible

## 7.4 Recall Constraints (Critical for Believability)

When generating dialogue/reasoning, `MemoryRecallService` returns:

- Top-K memories by relevance to topic + recency + importance
- **Never** full memory dump to LLM
- Inject explicit: *"You do not remember anything else about this topic with certainty."*

## 7.5 Forgetting & Decay

Daily tick:

```
importance' = importance * (1 - baseDecayRate * (1 - conscientiousnessBonus))
confidence' = confidence * decayFactor
```

Below thresholds:

- Memory archived (hard to recall)
- Memory **distorted** (misremembering — see below)

## 7.6 Misremembering

When confidence drops but emotional valence is extreme:

- Details swap (who said what)
- Timeline compression (*"It feels like years ago"*)
- Attribution error (blame wrong person)

Triggered by: high neuroticism, alcohol scenario flag (future), stress.

**Simulation logs ground truth** separately from character belief.

## 7.7 Lying & Manipulation

Characters may **express** statements contradicting their `KnowledgeBase`:

```typescript
interface StatementIntent {
  speakerId: string;
  content: string;
  isDeceptive: boolean;
  targetBeliefChange?: string;
}
```

Detection by listeners uses:

- Trust in speaker
- Consistency with observed facts
- Manipulation trait of speaker vs skepticism of listener

## 7.8 Knowledge vs Memory

| Concept | Definition |
|---------|------------|
| **Memory** | Subjective record; may be wrong |
| **Knowledge** | Current working beliefs (`KnowledgeFact[]`) |

Knowledge updates when:

- Memory consolidated into belief
- Trusted conversation accepted
- Observation confirmed

## 7.9 Secret Lifecycle

```
Created (scenario) → Hidden stress accumulates
        ↓
Near slip (stress threshold) → partial hints in dialogue
        ↓
Reveal trigger (event, confrontation, discovery)
        ↓
Secret becomes fact in others' knowledge (with provenance)
        ↓
Aftermath goals activated (damage control, revenge, relief)
```

## 7.10 Rumour as Memory Special Case

Rumours are **low-confidence knowledge** with chain of sources:

```
Rumour: "Jake cheated"
  source: Emma heard from Mia who heard from unknown
  confidence: 0.35
```

Spread mechanics in Event System doc.

## 7.11 Player-Facing Memory UI

Left panel character inspect:

- **Public mood** (always)
- **Observed goal** (player inference from behavior)
- **Player-known facts** about character (not full memory dump)

Optional late-game unlock: *"Journal"* summarizing what player witnessed.

## 7.12 Design Examples

### Day 1
Emma compliments Jake. Memory importance: 0.12, Happy.

### Day 8
Emma insults Jake after rumour. Memory importance: 0.88, Angry.

Old compliment still exists but **recall rank drops** unless Jake's anxious attachment triggers obsessive replay.

This produces **nostalgic confrontation dialogue** without scripting.
