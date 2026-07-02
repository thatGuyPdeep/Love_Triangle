import { describe, expect, it } from 'vitest';
import { getRoomLayout, toWorldPosition } from '@/game/scenes/sceneConstants';

describe('sceneConstants', () => {
  it('offsets local positions into world space per room', () => {
    expect(toWorldPosition('cafe_main', { x: 1, y: 0, z: 2 })).toEqual([1, 0, 2]);
    expect(toWorldPosition('back_alley', { x: 0, y: 0, z: 1 })).toEqual([-16, 0, 1]);
    expect(toWorldPosition('apartment_lobby', { x: 0.5, y: 0, z: 0 })).toEqual([16.5, 0, 0]);
  });

  it('returns local coords when room is unknown', () => {
    expect(toWorldPosition('unknown_room', { x: 3, y: 1, z: -2 })).toEqual([3, 1, -2]);
  });

  it('exposes all Sunset Café locations', () => {
    const ids = ['cafe_main', 'back_alley', 'apartment_lobby'].map(
      (id) => getRoomLayout(id)?.id,
    );
    expect(ids).toEqual(['cafe_main', 'back_alley', 'apartment_lobby']);
  });
});
