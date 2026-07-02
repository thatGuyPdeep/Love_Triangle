import { describe, expect, it } from 'vitest';
import { createIdentityComponent, createTransformComponent } from '@/core/ecs';
import {
  World,
  createSaveGame,
  loadWorldFromSave,
  roundTripWorldState,
  computeWorldHash,
  MemorySaveStore,
} from '@/core/world';

describe('World', () => {
  it('creates and destroys entities with components', () => {
    const world = World.createEmpty({ seed: 'test-seed' });
    const id = world.createEntity({
      type: 'character',
      identity: createIdentityComponent({ characterId: 'emma', name: 'Emma' }),
      transform: createTransformComponent({ roomId: 'cafe_main' }),
    });

    expect(world.entityCount()).toBe(1);
    expect(world.components.identity.get(id)?.name).toBe('Emma');

    world.destroyEntity(id);
    expect(world.entityCount()).toBe(0);
  });

  it('increments version on mutation', () => {
    const world = World.createEmpty({ seed: 'version-seed' });
    expect(world.version).toBe(0);

    world.createEntity({ type: 'location' });
    expect(world.version).toBe(1);
  });

  it('round-trips serialize and deserialize', () => {
    const world = World.createEmpty({ seed: 'round-trip' });
    world.createEntity({
      type: 'character',
      identity: createIdentityComponent({ characterId: 'jake', name: 'Jake', role: 'regular' }),
    });

    const restored = World.fromState(world.serialize());
    expect(restored.seed).toBe('round-trip');
    expect(restored.entityCount()).toBe(1);
    expect(restored.version).toBe(world.version);
  });

  it('produces stable world hashes for identical state', async () => {
    const world = World.createEmpty({ seed: 'hash-seed' });
    world.createEntity({ type: 'character' });

    const hashA = await computeWorldHash(world.serialize());
    const hashB = await computeWorldHash(roundTripWorldState(world.serialize()));

    expect(hashA).toBe(hashB);
    expect(hashA).toHaveLength(64);
  });

  it('persists through MemorySaveStore', async () => {
    const world = World.createEmpty({ seed: 'save-seed' });
    world.createEntity({ type: 'character' });

    const store = new MemorySaveStore();
    const save = createSaveGame(world, 'slot-1');
    await store.save('slot-1', save);

    const loaded = await store.load('slot-1');
    expect(loaded).not.toBeNull();
    if (!loaded) {
      throw new Error('Expected save to exist');
    }

    const restored = loadWorldFromSave(loaded);
    expect(restored.entityCount()).toBe(1);
    expect(restored.seed).toBe('save-seed');
  });
});
