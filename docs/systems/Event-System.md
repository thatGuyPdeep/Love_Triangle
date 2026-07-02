# Event System

**Project:** Project Chimera  
**Version:** 1.0  
**Status:** Preproduction Specification  

---

## 1. Purpose

The Event System is the **nervous system** of the simulation — a typed, append-only event log plus pub/sub bus connecting all subsystems without tight coupling.

---

## 2. Core Components

| Component | Responsibility |
|-----------|----------------|
| `EventLog` | Append-only store in WorldState |
| `EventBus` | Pub/sub for systems and UI |
| `EventFactory` | Typed constructors with validation |
| `EventClassifier` | Major vs minor, drama weight |
| `RumourEngine` | Gossip creation and spread |

---

## 3. Event Record Schema

```typescript
interface SimEvent {
  id: EventId;
  type: SimEventType;
  timestamp: GameTimestamp;
  actors: CharacterId[];
  witnesses: CharacterId[];
  locationId: LocationId;
  payload: SimEventPayload;
  causalParentId?: EventId;
  visibility: EventVisibility;
  dramaWeight: number;
}

type EventVisibility = 'public' | 'private' | 'secret';

interface GameTimestamp {
  day: number;
  phase: Phase;
  tick: number;
}
```

---

## 4. Event Type Catalog

### 4.1 Conversation Events

| Type | Payload | dramaWeight |
|------|---------|-------------|
| `conversation.started` | `{ sessionId, topic, participants }` | 0.1 |
| `conversation.utterance` | `{ sessionId, speakerId, tags[], deceptive? }` | 0.2–0.6 |
| `conversation.ended` | `{ sessionId, reason }` | 0.1 |

### 4.2 Relationship Events

| Type | Payload | dramaWeight |
|------|---------|-------------|
| `relationship.changed` | `{ from, to, deltas, newState }` | 0.3–0.8 |
| `relationship.threshold_crossed` | `{ from, to, thresholdName }` | 0.7 |

### 4.3 Memory Events

| Type | Payload | dramaWeight |
|------|---------|-------------|
| `memory.formed` | `{ characterId, memoryId, importance }` | 0.2 |
| `memory.distorted` | `{ characterId, memoryId, distortionFlag }` | 0.4 |

### 4.4 Information Events

| Type | Payload | dramaWeight |
|------|---------|-------------|
| `rumour.created` | `{ rumourId, content, originId }` | 0.5 |
| `rumour.spread` | `{ rumourId, from, to, newConfidence }` | 0.3 |
| `rumour.believed` | `{ characterId, rumourId }` | 0.6 |
| `rumour.rejected` | `{ characterId, rumourId }` | 0.2 |
| `secret.revealed` | `{ secretId, revealer, audience[] }` | 0.9 |
| `secret.stress_peak` | `{ characterId, secretId }` | 0.4 |
| `knowledge.gained` | `{ characterId, factId, channel }` | 0.2 |

### 4.5 Player Events

| Type | Payload | dramaWeight |
|------|---------|-------------|
| `player.action` | `{ intent, outcome }` | 0.3–0.7 |
| `player.action_rejected` | `{ intent, reason }` | 0.1 |
| `player.lie_detected` | `{ targetId }` | 0.8 |

### 4.6 World Events

| Type | Payload | dramaWeight |
|------|---------|-------------|
| `character.moved` | `{ characterId, from, to }` | 0.05 |
| `character.emotion_spike` | `{ characterId, valenceDelta }` | 0.3 |
| `phase.changed` | `{ from, to }` | 0.0 |
| `day.changed` | `{ day }` | 0.0 |

---

## 5. Event Bus API

```typescript
interface IEventBus {
  emit(event: SimEvent): void;
  subscribe(type: SimEventType | '*', handler: EventHandler): Unsubscribe;
  subscribeMajor(handler: EventHandler): Unsubscribe;
}

type EventHandler = (event: SimEvent) => void;
```

### 5.1 Delivery Rules

- Synchronous during tick (handlers must be fast)
- Handlers must not emit recursive events of same type without guard
- UI store subscription batches updates per tick end

---

## 6. Causality Chains

Every consequential event should set `causalParentId`:

```
player.action (tell rumour)
  → rumour.created
    → rumour.spread
      → rumour.believed
        → relationship.changed
          → conversation.started (confrontation)
```

`EventLog.queryChain(eventId)` walks parents for recap.

---

## 7. Visibility & Witnesses

### 7.1 Witness Calculation

```typescript
function computeWitnesses(event: SimEvent, world: WorldState): CharacterId[] {
  const inRoom = getCharactersInLocation(event.locationId);
  return inRoom.filter(c =>
    !event.actors.includes(c) &&
    event.visibility !== 'secret'
  );
}
```

### 7.2 Secret Events

`visibility: 'secret'` → only `actors` receive perception/memory encoding.

---

## 8. Major Event Classification

```typescript
function isMajorEvent(event: SimEvent): boolean {
  return event.dramaWeight >= 0.6 ||
    event.type === 'secret.revealed' ||
    event.type === 'relationship.threshold_crossed';
}
```

Major events:

- Trigger pause-on-event (if enabled)
- Toast notification
- Audio layer shift
- Recap priority

---

## 9. Rumour Engine

### 9.1 Rumour Entity

```typescript
interface Rumour {
  id: RumourId;
  content: string;
  originCharacterId: CharacterId;
  originEventId: EventId;
  confidence: number;
  distortionLevel: number;
  spreadGraph: Array<{ from: CharacterId; to: CharacterId; tick: number }>;
  active: boolean;
}
```

### 9.2 Creation

Triggers:

- Player `rumour` intent success
- Character `gossip` action
- Misinterpreted observation (low confidence inference → rumour)

```typescript
confidence_initial = 0.35 * (1 - honesty_of_origin)
```

### 9.3 Propagation (Each Phase)

For each active rumour:

```
candidates = friends of knowers with trust > 40
for each candidate:
  if rng() < spreadProbability(trust, extraversion):
    spread rumour, confidence *= 0.85
    distortionLevel += 0.1
    emit rumour.spread
```

Max hops before `active = false`: 6

### 9.4 Distortion

On spread, mutate content via template:

- Add/remove actor
- Intensify verb ("talked" → "flirted")
- Invert valence (rare)

Use `RumourMutator` rules — LLM optional for flavor text only after mutation.

### 9.5 Belief Resolution

When rumour reaches character C:

```typescript
acceptProb = trust(source→C) * 0.5 + neuroticism(C) * 0.2 + existingSuspicion * 0.3;
```

Accept → `knowledge.gained` + `rumour.believed`  
Reject → `rumour.rejected`, optional trust hit to source

---

## 10. Secret Reveal Pipeline

```
1. SecretStressSystem detects stress > threshold OR confession action
2. Emit secret.stress_peak (optional)
3. DecisionEngine selects reveal action
4. SecretSystem.emit secret.revealed
5. All witnesses gain knowledge.gained
6. RelationshipUpdateSystem applies betrayal deltas
7. MemoryEncodingSystem encodes for all participants
```

---

## 11. Event Log Queries

```typescript
interface EventLog {
  append(event: SimEvent): void;
  getSince(timestamp: GameTimestamp): SimEvent[];
  getByType(type: SimEventType): SimEvent[];
  getChain(eventId: EventId): SimEvent[];
  getMajorEvents(): SimEvent[];
  exportForRecap(): RecapExport;
}
```

---

## 12. Compaction

At day boundary:

- Archive minor events older than 2 days to `daySummaries[]`
- Retain all major events full session

---

## 13. Drama Score Integration

```typescript
world.dramaScore += event.dramaWeight;
world.dramaScore *= 0.95; // each phase decay
```

---

## 14. Subscribers (Default)

| Subscriber | Events |
|------------|--------|
| `PerceptionSystem` | `*` public/private in location |
| `MemoryEncodingSystem` | salient subset |
| `RelationshipUpdateSystem` | social/information |
| `EmotionSystem` | utterance, threshold, reveal |
| `AudioDirector` | major, phase |
| `UISnapshotBuilder` | `*` (batch tick end) |
| `DramaRecapCollector` | major |

---

## 15. Testing

- [ ] Append-only enforced
- [ ] causalParentId chain integrity
- [ ] Witness calculation correct per visibility
- [ ] Rumour spread respects trust threshold
- [ ] Major event classifier stable
- [ ] No subscribers mutate event log in place

---

## 16. Module Map

```
src/core/events/
├── EventBus.ts
├── EventLog.ts
├── EventFactory.ts
├── eventTypes.ts
├── RumourEngine.ts
└── eventClassifier.ts
```

---

## 17. Related Documents

- [Simulation Rules](./Simulation-Rules.md)
- [Memory System](./Memory-System.md)
- [Relationship Engine](./Relationship-Engine.md)
- [GDD Chapter 10](../gdd/10-emergent-narrative.md)
