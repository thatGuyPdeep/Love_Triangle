import type { EntityId, EntityType } from '@/core/ecs';
import {
  ComponentRegistry,
  createIdentityComponent,
  createTransformComponent,
  EntityRegistry,
  type IdentityComponent,
  type TransformComponent,
} from '@/core/ecs';
import { WORLD_SCHEMA_VERSION } from './constants';
import {
  createDefaultClock,
  createEmptyWorldState,
  type GameClockState,
  type WorldState,
} from './types';

export interface CreateEntityInput {
  type: EntityType;
  identity?: IdentityComponent;
  transform?: TransformComponent;
}

export interface WorldOptions {
  seed?: string;
  scenarioId?: string | null;
}

export class World {
  readonly entities: EntityRegistry;
  readonly components: ComponentRegistry;

  private meta: Omit<WorldState, 'entities' | 'components'>;

  private constructor(
    entities: EntityRegistry,
    components: ComponentRegistry,
    meta: Omit<WorldState, 'entities' | 'components'>,
  ) {
    this.entities = entities;
    this.components = components;
    this.meta = meta;
  }

  static createEmpty(options: WorldOptions = {}): World {
    const seed = options.seed ?? crypto.randomUUID();
    const base = createEmptyWorldState(seed, options.scenarioId ?? null);
    return World.fromState({
      ...base,
      entities: { nextEntityNumber: 1, entities: [] },
      components: { identity: [], transform: [] },
    });
  }

  static fromState(state: WorldState): World {
    if (state.schemaVersion !== WORLD_SCHEMA_VERSION) {
      throw new Error(`Unsupported world schema: ${state.schemaVersion}`);
    }

    const entities = new EntityRegistry();
    const components = new ComponentRegistry();
    entities.deserialize(state.entities);
    components.deserialize(state.components);

    const { entities: _e, components: _c, ...meta } = state;
    return new World(entities, components, meta);
  }

  get version(): number {
    return this.meta.version;
  }

  get seed(): string {
    return this.meta.seed;
  }

  get scenarioId(): string | null {
    return this.meta.scenarioId;
  }

  get clock(): GameClockState {
    return this.meta.clock;
  }

  createEntity(input: CreateEntityInput): EntityId {
    const id = this.entities.create(input.type);

    if (input.identity) {
      this.components.identity.set(id, input.identity);
    }

    if (input.transform) {
      this.components.transform.set(id, input.transform);
    }

    this.bumpVersion();
    return id;
  }

  destroyEntity(id: EntityId): void {
    this.entities.destroy(id);
    this.components.removeAllForEntity(id);
    this.bumpVersion();
  }

  entityCount(): number {
    return this.entities.count();
  }

  bumpVersion(): void {
    this.meta.version += 1;
  }

  serialize(): WorldState {
    return {
      ...this.meta,
      schemaVersion: WORLD_SCHEMA_VERSION,
      entities: this.entities.serialize(),
      components: this.components.serialize(),
    };
  }
}

export function createDemoWorld(seed = 'demo-seed'): World {
  const world = World.createEmpty({ seed, scenarioId: null });

  world.createEntity({
    type: 'location',
    identity: createIdentityComponent({ name: 'Sunset Café', role: 'location' }),
    transform: createTransformComponent({ roomId: 'cafe_main' }),
  });

  world.createEntity({
    type: 'character',
    identity: createIdentityComponent({ name: 'Emma', role: 'barista', portraitId: 'emma' }),
    transform: createTransformComponent({
      roomId: 'cafe_main',
      position: { x: -1, y: 0, z: 0 },
    }),
  });

  world.createEntity({
    type: 'character',
    identity: createIdentityComponent({ name: 'Jake', role: 'regular', portraitId: 'jake' }),
    transform: createTransformComponent({
      roomId: 'cafe_main',
      position: { x: 1, y: 0, z: 0 },
    }),
  });

  return world;
}

export { createDefaultClock, createEmptyWorldState };
