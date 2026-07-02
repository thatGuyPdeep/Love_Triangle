import type { EntityId } from './types';
import { MapComponentStore } from './ComponentStore';
import type { IdentityComponent, TransformComponent } from './components';

export interface SerializedComponentRegistry {
  identity: Array<[EntityId, IdentityComponent]>;
  transform: Array<[EntityId, TransformComponent]>;
}

export class ComponentRegistry {
  readonly identity = new MapComponentStore<IdentityComponent>();
  readonly transform = new MapComponentStore<TransformComponent>();

  removeAllForEntity(entityId: EntityId): void {
    this.identity.delete(entityId);
    this.transform.delete(entityId);
  }

  clear(): void {
    this.identity.clear();
    this.transform.clear();
  }

  serialize(): SerializedComponentRegistry {
    return {
      identity: this.identity.serialize(),
      transform: this.transform.serialize(),
    };
  }

  deserialize(data: SerializedComponentRegistry): void {
    this.identity.deserialize(data.identity);
    this.transform.deserialize(data.transform);
  }
}
