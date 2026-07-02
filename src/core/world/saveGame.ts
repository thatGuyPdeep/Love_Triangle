import { World } from './World';
import type { SaveGame, WorldState } from './types';

export function createSaveGame(world: World, slotId = 'autosave'): SaveGame {
  const now = new Date().toISOString();
  return {
    id: slotId,
    createdAt: now,
    updatedAt: now,
    worldState: world.serialize(),
  };
}

export function loadWorldFromSave(save: SaveGame): World {
  return World.fromState(save.worldState);
}

export function roundTripWorldState(state: WorldState): WorldState {
  return World.fromState(state).serialize();
}
