import type { EntityId } from './types';
import { MapComponentStore } from './ComponentStore';
import type {
  BehaviorComponent,
  EmotionComponent,
  GoalComponent,
  IdentityComponent,
  MemoryComponent,
  PersonalityComponent,
  RelationshipBundleComponent,
  SecretComponent,
  TransformComponent,
} from './components';

export interface SerializedComponentRegistry {
  identity: Array<[EntityId, IdentityComponent]>;
  transform: Array<[EntityId, TransformComponent]>;
  personality: Array<[EntityId, PersonalityComponent]>;
  emotion: Array<[EntityId, EmotionComponent]>;
  goal: Array<[EntityId, GoalComponent]>;
  secret: Array<[EntityId, SecretComponent]>;
  relationship: Array<[EntityId, RelationshipBundleComponent]>;
  memory: Array<[EntityId, MemoryComponent]>;
  behavior: Array<[EntityId, BehaviorComponent]>;
}

export class ComponentRegistry {
  readonly identity = new MapComponentStore<IdentityComponent>();
  readonly transform = new MapComponentStore<TransformComponent>();
  readonly personality = new MapComponentStore<PersonalityComponent>();
  readonly emotion = new MapComponentStore<EmotionComponent>();
  readonly goal = new MapComponentStore<GoalComponent>();
  readonly secret = new MapComponentStore<SecretComponent>();
  readonly relationship = new MapComponentStore<RelationshipBundleComponent>();
  readonly memory = new MapComponentStore<MemoryComponent>();
  readonly behavior = new MapComponentStore<BehaviorComponent>();

  removeAllForEntity(entityId: EntityId): void {
    this.identity.delete(entityId);
    this.transform.delete(entityId);
    this.personality.delete(entityId);
    this.emotion.delete(entityId);
    this.goal.delete(entityId);
    this.secret.delete(entityId);
    this.relationship.delete(entityId);
    this.memory.delete(entityId);
    this.behavior.delete(entityId);
  }

  clear(): void {
    this.identity.clear();
    this.transform.clear();
    this.personality.clear();
    this.emotion.clear();
    this.goal.clear();
    this.secret.clear();
    this.relationship.clear();
    this.memory.clear();
    this.behavior.clear();
  }

  serialize(): SerializedComponentRegistry {
    return {
      identity: this.identity.serialize(),
      transform: this.transform.serialize(),
      personality: this.personality.serialize(),
      emotion: this.emotion.serialize(),
      goal: this.goal.serialize(),
      secret: this.secret.serialize(),
      relationship: this.relationship.serialize(),
      memory: this.memory.serialize(),
      behavior: this.behavior.serialize(),
    };
  }

  deserialize(data: SerializedComponentRegistry): void {
    this.identity.deserialize(data.identity);
    this.transform.deserialize(data.transform);
    this.personality.deserialize(data.personality);
    this.emotion.deserialize(data.emotion);
    this.goal.deserialize(data.goal);
    this.secret.deserialize(data.secret);
    this.relationship.deserialize(data.relationship);
    this.memory.deserialize(data.memory);
    this.behavior.deserialize(data.behavior);
  }
}
