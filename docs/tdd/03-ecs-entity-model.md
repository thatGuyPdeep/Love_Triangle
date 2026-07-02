# TDD Chapter 3: ECS & Entity Model

## 3.1 Why ECS (Partial)

Full ECS like Bevy is overkill. We use **ECS-inspired** patterns:

- **Entities** = character IDs, location IDs, conversation session IDs
- **Components** = plain data structs attached to entities
- **Systems** = stateless processors querying component sets

Skip archetype storage optimization until profiling demands it.

## 3.2 Entity Registry

```typescript
type EntityId = string;

interface EntityRegistry {
  create(type: EntityType): EntityId;
  destroy(id: EntityId): void;
  has(id: EntityId): boolean;
}

type EntityType = 'character' | 'location' | 'conversation' | 'rumour' | 'player_proxy';
```

## 3.3 Core Components

| Component | Entity | Key Fields |
|-----------|--------|------------|
| `IdentityComponent` | character | name, portraitId, role |
| `PersonalityComponent` | character | ocean, attachment, values, traits |
| `EmotionComponent` | character | valence, arousal, moodLabel |
| `GoalComponent` | character | longTerm[], shortTerm, current |
| `MemoryComponent` | character | records[], capacity |
| `KnowledgeComponent` | character | facts[] with provenance |
| `SecretComponent` | character | secrets[] |
| `ScheduleComponent` | character | locationIntent, availability |
| `TransformComponent` | character | roomId, position, rotation |
| `RelationshipBundleComponent` | character | outgoing edges map |
| `ReputationComponent` | character | viewsHeld, viewsOfMe cache |
| `LocationComponent` | location | capacity, privacy, adjacent |
| `ConversationComponent` | conversation | participants, turn, topic |
| `RumourComponent` | rumour | content, confidence, chain |

## 3.4 Component Storage

```typescript
interface ComponentStore<T> {
  get(entityId: EntityId): T | undefined;
  set(entityId: EntityId, data: T): void;
  delete(entityId: EntityId): void;
  query(): Iterable<[EntityId, T]>;
}
```

Implemented as `Map<EntityId, T>` per component type — simple, debuggable.

## 3.5 System Interface

```typescript
interface System {
  readonly id: string;
  readonly priority: number; // lower runs first
  readonly phase: 'pre' | 'sim' | 'post';

  execute(ctx: SystemContext): void;
}

interface SystemContext {
  readonly clock: GameClock;
  readonly rng: AleatoryRNG;
  readonly components: ComponentRegistry;
  readonly events: IEventBus;
  readonly world: WorldState;
}
```

## 3.6 System Registration Order (Default Tick)

| Priority | System | Phase |
|----------|--------|-------|
| 10 | `ScheduleSystem` | pre |
| 20 | `GoalPlanningSystem` | pre |
| 30 | `ActionSelectionSystem` | sim |
| 40 | `MovementSystem` | sim |
| 50 | `ConversationInitSystem` | sim |
| 60 | `PlayerActionQueueSystem` | sim |
| 70 | `InteractionResolutionSystem` | sim |
| 80 | `PerceptionSystem` | post |
| 90 | `MemoryEncodingSystem` | post |
| 100 | `RelationshipUpdateSystem` | post |
| 110 | `EmotionDecaySystem` | post |
| 120 | `RumourPropagationSystem` | post |
| 130 | `SecretStressSystem` | post |
| 140 | `EventLogSystem` | post |

## 3.7 Queries

```typescript
// Example: all characters in room with active conversation goal
function queryCharactersReadyToTalk(ctx: SystemContext, roomId: string): EntityId[] {
  // filter by TransformComponent.roomId + GoalComponent.current.type === 'talk'
}
```

Keep queries in dedicated `queries/` files — not duplicated in systems.

## 3.8 Tags (Optional Lightweight)

Bitflags or string tags for fast filters: `@gossip-prone`, `@in-conversation`.

## 3.9 Serialization

Components implement `serialize()` / `deserialize()` for saves.

Version field on each component for migrations.

## 3.10 Testing ECS

- Unit test systems in isolation with mock `SystemContext`
- Fixture builders: `createCharacter({ neuroticism: 0.9 })`

## 3.11 Anti-Pattern: OOP Character Class

```typescript
// NEVER
class Character {
  talk() { this.trust += 5; this.llm.generate(); }
}
```

```typescript
// ALWAYS
ActionSelectionSystem selects talk action → events emitted → other systems react
```
