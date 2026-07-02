# Simulation Rules

**Project:** Project Chimera  
**Version:** 1.0  
**Status:** Preproduction Specification  

---

## 1. Purpose

Defines **deterministic rules** governing the social simulation. These rules are the source of truth — not LLM output, not player assumption.

If it is not defined here or in linked system specs (Memory, Relationship, Event), it does not happen automatically.

---

## 2. Simulation Authority Model

| Domain | Owner | LLM Role |
|--------|-------|----------|
| Who is where | `TransformComponent` | Describe location only |
| Relationship values | `RelationshipUpdateSystem` | Express feelings in words |
| What character believes | `KnowledgeComponent` | Speak from beliefs |
| What happened (truth) | `EventLog` | Cannot alter |
| Character mood | `EmotionComponent` | Express mood |
| Goals | `GoalComponent` | Wording only |
| Secrets revealed | `SecretSystem` | Confession dialogue after reveal flag |

---

## 3. Time & Ticks

### 3.1 Tick Definition

One tick = **1 in-game minute** (configurable constant `MINUTES_PER_TICK`).

### 3.2 Phase Boundaries

| Phase | Minute Range |
|-------|--------------|
| Morning | 360–719 (6:00–11:59) |
| Afternoon | 720–1079 (12:00–17:59) |
| Evening | 1080–1319 (18:00–21:59) |
| Night | 1320–359 + 0–359 (22:00–5:59) |

### 3.3 Day Rollover

At minute 360 (6:00 AM):

- Increment `clock.day`
- Run daily systems (see §8)
- Emit `day.changed` event

---

## 4. System Execution Order

Each tick executes registered systems in priority order (see TDD Ch.3).

**Invariant:** No system reads stale state mutated later in same phase without re-query.

**Invariant:** Systems communicate via events or component mutation — not direct calls to other systems (except shared pure utilities).

---

## 5. Information Flow Rules

### 5.1 Provenance Requirement

Every `KnowledgeFact` must have valid `ProvenanceRecord`.

Valid channels: `observation | conversation | rumour | confession | discovery | inference`

**Invalid:** `scenario_seed` only for initial setup facts flagged `isSeedFact: true`

### 5.2 Observation Rules

Character C observes event E if:

```
C.locationId === E.locationId
AND E.visibility !== 'secret'
AND (E.type is utterance AND C is participant OR E.visibility === 'public')
```

Partial visibility: `private` events visible only to `actors + witnesses`.

### 5.3 Conversation Belief Transfer

When speaker S tells listener L claim X:

```
acceptanceProbability = f(trust(S→L), agreeableness(L), confidence(S presents), consistency with L's knowledge)
```

If accepted:

- L gains KnowledgeFact with provenance channel `conversation`, source S
- Confidence inherited from S's presentation, capped by trust

If rejected:

- Optional suspicion increase
- Optional memory: "S told me something I didn't believe"

### 5.4 Rumour Rules

See [Event System](./Event-System.md). Summary:

- Rumours always have confidence < 0.7 initially
- Each hop: confidence *= 0.85, content may mutate
- Cannot exceed observer's trust in source for acceptance cap

### 5.5 Inference Rules

Character may infer fact F only if:

- Personality threshold met (high neuroticism + suspicion)
- Sufficient indirect evidence facts exist
- Inference tagged channel `inference` with low confidence (≤ 0.4)

---

## 6. Action Selection Rules

### 6.1 Candidate Actions

| Action | Preconditions |
|--------|---------------|
| `move` | Target room accessible |
| `talk` | Co-located OR remote channel (player text) |
| `idle` | Always available |
| `avoid` | Target character present |
| `investigate` | Suspicion goal active |
| `gossip` | Extraversion + scenario day ≥ rumour_enabled_day |

### 6.2 Scoring Formula

```typescript
score(a) =
  goalAlignment(a) * 3.0 +
  needUrgency(a) * 2.0 +
  personalityAffinity(a) * 1.5 -
  socialRisk(a) * 2.0 -
  recentRepeatPenalty(a) * 1.0
```

Winner: `argmax(score)` with seeded tie-break.

### 6.3 Social Risk

Risk includes:

- Confronting character with high fear metric
- Confessing secret when stress < threshold
- Gossip in public room (witness probability)

---

## 7. Interaction Resolution

### 7.1 Conversation Initiation

If two characters in same room AND at least one has `talk` action targeting the other:

- Create `ConversationSession`
- Max 8 turns unless interrupted
- Interrupt on: emotion spike > threshold, `walk_away` action, major event

### 7.2 Utterance Effects

Each utterance may trigger:

| Tag | Effect |
|-----|--------|
| `compliment` | love+, respect+ small |
| `insult` | trust-, love- medium |
| `accusation` | suspicion+, confrontation check |
| `confession` | secret reveal pipeline |
| `deflection` | suspicion ambiguous |
| `apology` | forgiveness check |

Tags assigned by simulation `UtteranceClassifier` (rules + optional LLM assist read-only).

### 7.3 Walk Away

If trust < 15 mid-conversation:

- 30% chance per turn to end conversation (modified by patience)
- Emit `conversation.ended` with reason `hostility`

---

## 8. Daily Systems (Day Boundary)

Executed once at day rollover:

| System | Function |
|--------|----------|
| `MemoryConsolidationSystem` | Promote episodic → semantic; decay pass |
| `SecretStressSystem` | Apply daily hidden stress |
| `GoalRefreshSystem` | Clear short-term goals; plan new |
| `RelationshipCoolingSystem` | Decay jealousy slightly unless reinforced |
| `HistoryCompressionSystem` | Summarize edge histories weekly |

---

## 9. Player Influence Rules

### 9.1 Queue Processing

One player action per target character per tick.

Parse failures return UI error — no sim advance penalty.

### 9.2 Influence Success

```typescript
successScore =
  trust(target → playerChannel) * 0.4 +
  agreeableness(target) * 0.2 +
  goalAlignment(message, target.goals) * 0.3 +
  moodReceptivity(target.mood) * 0.1
```

Thresholds:

- `> 0.65` → Accepted
- `0.35–0.65` → Partial
- `< 0.35` → Rejected

### 9.3 Player Lies

If player sends false `claimedTruth`:

- Stored in player action history
- If discovered later → trust collapse event

---

## 10. Emotion Rules

### 10.1 Mood Update

Valence/arousal adjusted by event impact × neuroticism amplifier.

Decay toward baseline at rate `0.02 per tick`.

### 10.2 Emotion Spike

Major events add instant delta:

| Event | Valence | Arousal |
|-------|---------|---------|
| Insult received | -0.4 | +0.3 |
| Secret revealed (self) | -0.6 | +0.5 |
| Confession accepted | +0.5 | +0.4 |
| Rumour believed | -0.3 | +0.2 |

---

## 11. Drama Score

```typescript
dramaScore = sum(recentEvents.dramaWeight) * decayFactor
decayFactor = 0.95 per phase
```

Used for audio intensity and recap highlighting — not player score.

---

## 12. Scenario Pressure Modifiers

Scenario config applies multipliers at day thresholds:

```typescript
interface PressureConfig {
  rumourEnabledDay: number;
  jealousyMultiplier: number;
  secretStressMultiplierByDay: Record<number, number>;
  confrontationThresholdOffset: number;
}
```

**Never** forces specific narrative — only shifts probabilities.

---

## 13. Invariants (CI Enforced)

1. No knowledge without provenance
2. No relationship delta without causal event in log
3. No secret reveal without reveal event
4. Event log append-only during session
5. World version monotonic increment
6. LLM outputs never write components directly

---

## 14. Edge Cases

| Case | Rule |
|------|------|
| Character alone in room | Idle or self-reflection (mood decay only) |
| All relationships broken | Scenario continues; isolation behaviors |
| Player spams input | Queue caps at 10; oldest dropped with notice |
| LLM dialogue slow | Character `typing` state; sim continues |
| Same fact told twice | Reinforce confidence slightly; memory "mentioned again" |

---

## 15. Constants File

All tunable numbers in `src/core/simulation/constants.ts` — not magic numbers in systems.

---

## 16. Related Documents

- [Memory System](./Memory-System.md)
- [Relationship Engine](./Relationship-Engine.md)
- [Event System](./Event-System.md)
- [AI Character Architecture](./AI-Character-Architecture.md)
