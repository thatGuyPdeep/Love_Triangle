import { describe, expect, it } from 'vitest';
import { EntityRegistry } from '@/core/ecs';

describe('EntityRegistry', () => {
  it('creates typed entity ids', () => {
    const registry = new EntityRegistry();
    const id = registry.create('character');

    expect(id).toBe('character_1');
    expect(registry.has(id)).toBe(true);
    expect(registry.getType(id)).toBe('character');
  });

  it('destroys entities', () => {
    const registry = new EntityRegistry();
    const id = registry.create('location');

    registry.destroy(id);
    expect(registry.has(id)).toBe(false);
  });

  it('round-trips through serialization', () => {
    const registry = new EntityRegistry();
    registry.create('character');
    registry.create('rumour');

    const restored = new EntityRegistry();
    restored.deserialize(registry.serialize());

    expect(restored.count()).toBe(2);
    expect(restored.has('character_1')).toBe(true);
    expect(restored.has('rumour_2')).toBe(true);
  });
});
