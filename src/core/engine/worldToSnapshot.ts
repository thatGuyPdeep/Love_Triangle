import type { World } from '@/core/world';
import type { UISnapshot } from '@/types';
import { INITIAL_TIMESTAMP } from '@/types';

export function worldToSnapshot(world: World): UISnapshot {
  return {
    worldVersion: world.version,
    timestamp: {
      day: world.clock.day,
      phase: world.clock.phase,
      tick: world.clock.tick,
    },
    scenarioId: world.scenarioId,
    isPaused: world.clock.paused,
    entityCount: world.entityCount(),
    seed: world.seed,
  };
}
