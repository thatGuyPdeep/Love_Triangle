export type EntityId = string;

export type EntityType =
  | 'character'
  | 'location'
  | 'conversation'
  | 'rumour'
  | 'player_proxy';

export interface ComponentStore<T> {
  get(entityId: EntityId): T | undefined;
  set(entityId: EntityId, data: T): void;
  delete(entityId: EntityId): void;
  has(entityId: EntityId): boolean;
  query(): Iterable<[EntityId, T]>;
  clear(): void;
  serialize(): Array<[EntityId, T]>;
  deserialize(entries: Array<[EntityId, T]>): void;
}

export interface SerializedEntityRegistry {
  nextEntityNumber: number;
  entities: Array<[EntityId, EntityType]>;
}
