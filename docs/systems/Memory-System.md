# Memory System

**Project:** Project Chimera  
**Version:** 1.0  
**Status:** Preproduction Specification  

---

## 1. Purpose

The Memory System models **subjective, fallible recall** — not objective history. Ground truth lives in the Event Log; memories are how characters remember (or misremember) events.

---

## 2. Memory Types

| Type | Storage | Decay Rate | Promotion |
|------|---------|------------|-----------|
| **Episodic** | Full context record | Fast (base 0.03/day) | → Semantic |
| **Semantic** | Generalized belief | Slow (0.005/day) | — |
| **Prospective** | Future intention | Until done/expired | — |
| **Flashbulb** | High-emotion moment | Very slow (0.001/day) | — |

---

## 3. Data Model

```typescript
interface MemoryRecord {
  id: MemoryId;
  characterId: CharacterId;
  type: 'episodic' | 'semantic' | 'prospective' | 'flashbulb';
  episodeRef?: EventId;
  summary: string;                    // LLM-generated once, immutable after set
  participants: CharacterId[];
  locationId?: LocationId;
  gameTime: GameTimestamp;
  emotionalTag: EmotionTag;
  importance: number;                 // 0.0–1.0
  confidence: number;                 // 0.0–1.0, decays
  valence: number;                    // -1.0–1.0
  source: MemorySource;
  relatedMemoryIds: MemoryId[];
  distortionFlags: DistortionFlag[];
  archived: boolean;
}

type MemorySource = 'experienced' | 'told' | 'overheard' | 'inferred';

type DistortionFlag =
  | 'attribution_swapped'
  | 'timeline_compressed'
  | 'emotional_exaggeration'
  | 'detail_invented';
```

---

## 4. Encoding Pipeline

### 4.1 Trigger

`MemoryEncodingSystem` subscribes to:

- `conversation.utterance` (salient only)
- `relationship.changed` (large deltas)
- `secret.revealed`
- `player.action` (target is character)
- `character.emotion_spike`

### 4.2 Salience Filter

Event passes if:

```
salience = emotionalIntensity * 0.5 + abs(relationshipDelta) * 0.3 + secretSeverity * 0.2
salience >= SALIENCE_THRESHOLD (default 0.15)
```

### 4.3 Importance Calculation

```typescript
importance =
  baseSalience *
  (1 + neuroticism * 0.3) *
  valueRelevanceMultiplier *
  repetitionBonus;

// Flashbulb if emotionalIntensity > 0.8
if (emotionalIntensity > 0.8) type = 'flashbulb';
```

### 4.4 Summary Generation

Call `MemorySummaryGenerator` (LLM) with **ground truth event JSON**.

Validate output → store on record.

Fallback template: `"Something happened with {participant} that made me feel {emotion}."`

### 4.5 Capacity

Active memory cap: **100 records** per character.

When exceeded: archive lowest `importance * confidence` records.

---

## 5. Recall Service

### 5.1 API

```typescript
interface MemoryRecallService {
  recall(ctx: RecallContext): MemoryRecallItem[];
}

interface RecallContext {
  characterId: CharacterId;
  topic?: string;
  participantId?: CharacterId;
  maxItems: number;           // default 5
  minConfidence: number;        // default 0.2
}
```

### 5.2 Ranking Algorithm

```typescript
score(m) =
  topicRelevance(m, ctx.topic) * 0.35 +
  m.importance * 0.25 +
  recencyScore(m.gameTime) * 0.20 +
  m.confidence * 0.15 +
  emotionalMatch(m, ctx) * 0.05
```

Return top-K sorted descending.

### 5.3 Recall for LLM

Bundle includes explicit footer:

> *You only remember the above clearly. Do not reference other details about this topic.*

---

## 6. Decay System

### 6.1 Daily Decay Pass

At day boundary:

```typescript
for (const memory of activeMemories) {
  const decayRate = BASE_DECAY[memory.type] * (1 - conscientiousness * 0.2);
  memory.importance *= (1 - decayRate);
  memory.confidence *= (1 - decayRate * 0.8);

  if (memory.importance < ARCHIVE_THRESHOLD (0.05)) {
    memory.archived = true;
  }
}
```

### 6.2 Reinforcement

Re-experiencing similar event:

```
memory.importance = min(1, memory.importance + 0.1)
```

---

## 7. Misremembering System

### 7.1 Trigger Conditions

Applied during consolidation (night):

```typescript
if (memory.confidence < 0.4 && abs(memory.valence) > 0.6) {
  if (rng() < misrememberProbability(neuroticism)) {
    applyDistortion(memory);
  }
}
```

### 7.2 Distortion Types

| Type | Effect |
|------|--------|
| `attribution_swapped` | Swap blame between participants |
| `timeline_compressed` | Move timestamp earlier |
| `emotional_exaggeration` | Valence ±0.2 |
| `detail_invented` | Add participant not present (rare, high neuroticism) |

### 7.3 Knowledge Sync

If semantic memory derived from distorted episodic:

- Update `KnowledgeComponent` with distorted belief
- Provenance chain preserved but confidence lowered

**Ground truth Event Log unchanged.**

---

## 8. Consolidation (Episodic → Semantic)

When episodic memory importance > 0.6 and age > 2 days:

Generate semantic summary:

> *"Jake is often unreliable about money."*

Create new `semantic` memory linked via `relatedMemoryIds`.

Episodic may archive after promotion.

---

## 9. Forgetting vs Lying

| | Forgetting | Lying |
|---|------------|-------|
| Intent | Passive decay | Active deception |
| Storage | confidence↓ | separate StatementIntent |
| Detection | N/A | Listeners compare to observations |

---

## 10. Memory-Influenced Behavior

| Memory Pattern | Behavior Modifier |
|----------------|-------------------|
| High negative valence + Jake | Avoid talk action +30% |
| Flashbulb betrayal | Permanent suspicion floor +10 |
| Positive semantic "Liam is kind" | Trust floor +5 |

Applied in `ActionSelectionSystem` scoring.

---

## 11. Player-Facing Memory UI

Characters do **not** expose full memory list to player by default.

Player sees:

- Observed behaviors
- Inferred goal labels
- Event log of witnessed scenes

Optional journal (post-MVP) lists player-witnessed events only.

---

## 12. Persistence

Memories serialize in `MemoryComponent`.

On load: recalculate derived caches (topic index).

---

## 13. Testing Checklist

- [ ] Salience filter rejects noise
- [ ] Decay archives old low-importance memories
- [ ] Misremembering only triggers below confidence threshold
- [ ] Recall never returns archived memories
- [ ] Recall respects maxItems
- [ ] Event log unchanged after distortion
- [ ] LLM summary rejection falls back to template

---

## 14. Constants

```typescript
const MEMORY_CONSTANTS = {
  SALIENCE_THRESHOLD: 0.15,
  ARCHIVE_THRESHOLD: 0.05,
  ACTIVE_CAP: 100,
  DEFAULT_RECALL_MAX: 5,
  BASE_DECAY: {
    episodic: 0.03,
    semantic: 0.005,
    prospective: 0.05,
    flashbulb: 0.001,
  },
};
```

---

## 15. Module Map

```
src/core/simulation/systems/
├── MemoryEncodingSystem.ts
├── MemoryDecaySystem.ts
├── MemoryConsolidationSystem.ts
└── MisrememberingSystem.ts

src/ai/memory/
└── MemorySummaryGenerator.ts

src/characters/memory/
├── MemoryRecord.ts
├── MemoryRecallService.ts
└── recallRanking.ts
```

---

## 16. Related Documents

- [Simulation Rules](./Simulation-Rules.md)
- [AI Character Architecture](./AI-Character-Architecture.md)
- [GDD Chapter 7](../gdd/07-memory-knowledge-secrets.md)
