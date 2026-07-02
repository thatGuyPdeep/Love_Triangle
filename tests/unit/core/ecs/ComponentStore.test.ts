import { describe, expect, it } from 'vitest';
import { MapComponentStore } from '@/core/ecs';

describe('MapComponentStore', () => {
  it('stores and retrieves component data', () => {
    const store = new MapComponentStore<{ name: string }>();
    store.set('character_1', { name: 'Emma' });

    expect(store.get('character_1')?.name).toBe('Emma');
    expect(store.has('character_1')).toBe(true);
  });

  it('serializes with stable entity ordering', () => {
    const store = new MapComponentStore<number>();
    store.set('b', 2);
    store.set('a', 1);

    expect(store.serialize()).toEqual([
      ['a', 1],
      ['b', 2],
    ]);
  });

  it('clears data on delete', () => {
    const store = new MapComponentStore<number>();
    store.set('character_1', 1);
    store.delete('character_1');

    expect(store.has('character_1')).toBe(false);
  });
});
