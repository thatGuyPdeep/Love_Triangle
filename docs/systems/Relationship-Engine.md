# Relationship Engine

**Project:** Project Chimera  
**Version:** 1.0  
**Status:** Preproduction Specification  

---

## 1. Purpose

The Relationship Engine maintains **directed, asymmetric social bonds** between characters. It is fully deterministic — relationship numbers change only via logged events and documented formulas.

---

## 2. Graph Model

```typescript
interface RelationshipGraph {
  getEdge(from: CharacterId, to: CharacterId): RelationshipEdge | undefined;
  setEdge(from: CharacterId, to: CharacterId, edge: RelationshipEdge): void;
  getOutgoing(from: CharacterId): RelationshipEdge[];
  getIncoming(to: CharacterId): RelationshipEdge[];
}
```

Storage: `RelationshipBundleComponent` on each character (outgoing edges).

Undirected queries compute both directions explicitly.

---

## 3. Metrics (Directed Edge)

| Metric | Range | Description |
|--------|-------|-------------|
| trust | 0–100 | Belief in honesty/reliability |
| love | 0–100 | Affection (romantic/platonic tagged) |
| fear | 0–100 | Intimidation/threat |
| respect | 0–100 | Admiration |
| attraction | 0–100 | Romantic/physical pull |
| jealousy | 0–100 | Pain from rival bonds |
| suspicion | 0–100 | Belief they hide something |
| dependency | 0–100 | Emotional reliance |
| debt | 0–100 | Owed favors |
| familiarity | 0–100 | Comfort from time together |

### 3.1 Derived Relationship State

```typescript
type RelationshipState =
  | 'stable'
  | 'strained'
  | 'broken'
  | 'recovering'
  | 'obsessive';

function deriveState(edge: RelationshipEdge): RelationshipState {
  if (edge.metrics.trust < 15 && edge.metrics.love > 50) return 'obsessive';
  if (edge.metrics.trust < 20) return 'broken';
  if (edge.metrics.trust < 40 || edge.metrics.suspicion > 60) return 'strained';
  if (edge.metrics.trust > 60 && edge.metrics.suspicion < 30) return 'stable';
  return 'recovering';
}
```

---

## 4. Update Pipeline

```
Event occurs
    ↓
RelationshipUpdateSystem.handle(event)
    ↓
Compute deltas per affected edge
    ↓
Apply clamps + state derivation
    ↓
Emit relationship.changed event
    ↓
HistoryCompressor (if threshold)
```

**Invariant:** Every delta traceable to `causalEventId`.

---

## 5. Delta Formulas

### 5.1 Base Event Impacts

| Event Type | trust | love | suspicion | jealousy |
|------------|-------|------|-----------|----------|
| Compliment | +2 | +1 | 0 | 0 |
| Insult | -5 | -3 | +2 | 0 |
| Betrayal witnessed | -15 | -8 | +10 | 0 |
| Secret kept (discovered) | -20 | -5 | +15 | 0 |
| Confession accepted | +5 | +10 | -5 | 0 |
| Confession rejected | -3 | -5 | 0 | 0 |
| Favor done | +4 | +2 | 0 | 0 |
| Rumour believed (negative) | -8 | -4 | +6 | 0 |
| Time together (tick) | 0 | 0 | 0 | 0 |

*familiarity* +0.01 per co-located tick (cap 100)

### 5.2 Personality Modifiers (Receiver)

```typescript
function applyPersonalityDelta(base: number, receiver: PersonalityComponent): number {
  let d = base;
  if (base < 0) {
    d *= (1 + receiver.traits.neuroticism * 0.3);      // hurts more
    d *= (1 - receiver.traits.forgiveness * 0.4);        // forgives less
  }
  if (base > 0 && base affects trust) {
    d *= (1 - receiver.ocean.agreeableness * 0.1);     // skeptical if low agreeableness
  }
  return d;
}
```

### 5.3 Attachment Modifiers

On perceived rejection:

| Attachment | love delta multiplier | trust delta multiplier |
|------------|----------------------|------------------------|
| Secure | 1.0 | 1.0 |
| Anxious | 1.3 | 1.2 |
| Avoidant | 0.7 | 0.8 |
| Fearful | 1.5 | 1.4 |

---

## 6. Jealousy Sub-Engine

When character A observes B showing attraction signals toward C (where A→B love or attraction > 50):

```typescript
jealousyDelta = signalStrength * A.traits.jealousy * 20;
A→B.jealousy += jealousyDelta;
A→C.suspicion += jealousyDelta * 0.3;
```

Signal strength from event payload (flirt utterance tag, gift, prolonged proximity).

---

## 7. Suspicion Sub-Engine

Increases when:

- Contradictory statements detected
- Secret almost slipped
- Rumour about target believed

Decreases when:

- Consistent honest interactions
- Vulnerability/confession accepted

```typescript
suspicionDelta = eventImpact * (1 + observer.ocean.neuroticism * 0.2);
```

---

## 8. Love & Attraction Dynamics

Separate metrics allow **friendship love** vs **romantic attraction**.

Scenario tags edges with `bondType: 'romantic' | 'platonic' | 'mixed'`.

Romantic scenarios weight attraction changes 1.5× on flirt events.

---

## 9. Dependency & Debt

**Dependency** rises with emotional support during crisis events.

**Debt** rises when character performs favor (covers lie, lends money).

High debt + low trust → coercive dialogue tone (LLM hint, not mechanic force).

---

## 10. Reputation Integration

Reputation tags update on observable behavior:

```typescript
interface ReputationView {
  observerId: CharacterId;
  subjectId: CharacterId;
  tags: Partial<Record<ReputationTag, number>>;
}
```

Example tag update on witnessed lie:

```
observer→subject.tags.Honest -= 0.15
observer→subject.tags.Manipulator += 0.10
```

Reputation influences **initial acceptance** of future statements:

```typescript
acceptanceBonus = reputation.tags.Honest * 0.1
```

---

## 11. History Compression

When `interactionCount % 10 === 0` or `|trust delta cumulative| > 25`:

Call `HistoryCompressor` (LLM) with interaction list → update `edge.historySummary`.

Used in dialogue context instead of full log.

---

## 12. Relationship Graph UI Feed

`SnapshotBuilder` exports:

```typescript
interface EdgeSnapshot {
  fromId: CharacterId;
  toId: CharacterId;
  metrics: Partial<RelationshipMetrics>;
  state: RelationshipState;
  displayEmoji: string;      // derived, not stored
  recentDelta?: number;      // for pulse animation
}
```

---

## 13. Threshold Events (Emergent)

System emits `relationship.threshold_crossed` when:

| Condition | Threshold Name |
|-----------|----------------|
| trust crosses 20 downward | `trust_collapse` |
| love crosses 75 upward | `love_deepening` |
| jealousy crosses 70 | `jealousy_crisis` |
| suspicion crosses 60 | `suspicion_critical` |

Scenario pressure modifies thresholds ± offset.

---

## 14. Cooling & Recovery

Daily passive (unless reinforced):

```
jealousy *= 0.95
suspicion *= 0.97 (if no new evidence)
```

Forgiveness trait adds recovery when apology event received:

```
trust += forgiveness * 8
```

---

## 15. Player Proxy Relationships

Optional `PlayerProxy` entity with edges representing how characters feel about player's meddling.

Low trust → ignore player advice.

---

## 16. Testing

- [ ] Delta only on events
- [ ] Asymmetric A→B vs B→A
- [ ] Clamping 0–100
- [ ] State derivation table
- [ ] Jealousy triggers on flirt observation
- [ ] Golden test: insult event → expected trust drop

---

## 17. Constants

Located in `src/characters/relationships/constants.ts`.

---

## 18. Module Map

```
src/characters/relationships/
├── RelationshipGraph.ts
├── RelationshipEdge.ts
├── deltaFormulas.ts
├── stateDerivation.ts
├── jealousyEngine.ts
└── reputationTags.ts

src/core/simulation/systems/
├── RelationshipUpdateSystem.ts
└── RelationshipCoolingSystem.ts
```

---

## 19. Related Documents

- [Simulation Rules](./Simulation-Rules.md)
- [Event System](./Event-System.md)
- [GDD Chapter 8](../gdd/08-relationships-social-graph.md)
