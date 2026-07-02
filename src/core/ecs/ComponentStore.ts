import type { ComponentStore, EntityId } from './types';

export class MapComponentStore<T> implements ComponentStore<T> {
  private readonly data = new Map<EntityId, T>();

  get(entityId: EntityId): T | undefined {
    return this.data.get(entityId);
  }

  set(entityId: EntityId, data: T): void {
    this.data.set(entityId, data);
  }

  delete(entityId: EntityId): void {
    this.data.delete(entityId);
  }

  has(entityId: EntityId): boolean {
    return this.data.has(entityId);
  }

  *query(): Iterable<[EntityId, T]> {
    yield* this.data.entries();
  }

  clear(): void {
    this.data.clear();
  }

  serialize(): Array<[EntityId, T]> {
    return [...this.data.entries()].sort(([a], [b]) => a.localeCompare(b));
  }

  deserialize(entries: Array<[EntityId, T]>): void {
    this.data.clear();
    for (const [entityId, value] of entries) {
      this.data.set(entityId, value);
    }
  }
}
