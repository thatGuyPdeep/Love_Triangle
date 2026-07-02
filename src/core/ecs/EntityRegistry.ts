import type { EntityId, EntityType, SerializedEntityRegistry } from './types';

export class EntityRegistry {
  private readonly entities = new Map<EntityId, EntityType>();
  private nextEntityNumber = 1;

  create(type: EntityType): EntityId {
    const id = `${type}_${String(this.nextEntityNumber)}`;
    this.nextEntityNumber += 1;
    this.entities.set(id, type);
    return id;
  }

  destroy(id: EntityId): void {
    if (!this.entities.has(id)) {
      throw new Error(`Entity not found: ${id}`);
    }
    this.entities.delete(id);
  }

  has(id: EntityId): boolean {
    return this.entities.has(id);
  }

  getType(id: EntityId): EntityType | undefined {
    return this.entities.get(id);
  }

  *query(): Iterable<[EntityId, EntityType]> {
    yield* this.entities.entries();
  }

  count(): number {
    return this.entities.size;
  }

  serialize(): SerializedEntityRegistry {
    return {
      nextEntityNumber: this.nextEntityNumber,
      entities: [...this.entities.entries()].sort(([a], [b]) => a.localeCompare(b)),
    };
  }

  deserialize(data: SerializedEntityRegistry): void {
    this.entities.clear();
    this.nextEntityNumber = data.nextEntityNumber;
    for (const [id, type] of data.entities) {
      this.entities.set(id, type);
    }
  }

  clear(): void {
    this.entities.clear();
    this.nextEntityNumber = 1;
  }
}
