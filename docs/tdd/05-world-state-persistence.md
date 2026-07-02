# TDD Chapter 5: World State & Persistence

## 5.1 WorldState Object

Single authoritative snapshot:

```typescript
interface WorldState {
  version: number;
  schemaVersion: string;
  seed: string;
  scenarioId: string;
  clock: GameClockState;
  entityRegistry: SerializedEntities;
  eventLog: SimEvent[];
  playerKnowledge: PlayerKnowledgeEntry[];
  playerActionHistory: PlayerActionRecord[];
  rumourRegistry: RumourState[];
  dramaScore: number;
  flags: Record<string, boolean>;
}
```

`WorldState` is **never** passed to LLM wholesale — only exports.

## 5.2 State Mutation Rule

Only `System` classes mutate WorldState during tick.

AI layer returns **proposals** validated by systems.

## 5.3 Snapshot for UI

Zustand store receives immutable snapshot post-tick:

```typescript
interface UISnapshot {
  worldVersion: number;
  characters: CharacterSnapshot[];
  relationships: EdgeSnapshot[];
  activeConversation?: ConversationSnapshot;
  recentEvents: SimEventSummary[];
}
```

Computed by `SnapshotBuilder` — denormalized for React perf.

## 5.4 Save Format

JSON compressed (gzip) or MessagePack for size.

```typescript
interface SaveGame {
  id: string;
  createdAt: ISO8601;
  updatedAt: ISO8601;
  worldState: WorldState;
  llmCache?: LLMResponseCache; // optional, can discard
}
```

## 5.5 Persistence Backends

| Mode | Storage |
|------|---------|
| Local | IndexedDB via `idb` wrapper |
| Cloud | Supabase Postgres `saves` table |

Cloud save schema mirrors local — same `schemaVersion`.

## 5.6 Migration Strategy

```typescript
const migrations: Record<string, (state: unknown) => WorldState> = {
  '1.0.0': migrate_1_0_0_to_1_1_0,
};
```

Run on load if `schemaVersion` mismatch.

## 5.7 Event Log Retention

Full log kept for session. Optional compaction after day boundary:

- Keep all `MajorEvent` + last 100 minor events
- Summarize older into `daySummary` field

## 5.8 LLM Cache (Optional)

Cache keyed by `{ promptHash, modelVersion }` for memory summaries.

Invalidate on model change.

**Never** cache player-influenced dialogue without including player action id.

## 5.9 Conflict Resolution (Cloud)

Last-write-wins with version counter — show conflict UI if two devices (future).

## 5.10 Autosave Triggers

- Day boundary
- Before `MajorEvent` resolution
- Player manual save
- Session exit

Debounce: max 1 autosave per 60 real seconds.

## 5.11 World Hash (Testing)

```typescript
function computeWorldHash(state: WorldState): string {
  return sha256(stableStringify(stripTransientFields(state)));
}
```

Used in golden tests.
