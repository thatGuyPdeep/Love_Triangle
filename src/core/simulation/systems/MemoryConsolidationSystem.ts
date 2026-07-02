import type { EventBus } from '@/core/events';
import type { World } from '@/core/world';
import type { System, SystemContext } from '@/core/simulation/types';
import { applyConsolidation } from '@/characters/memory';
import { resolveCharacterName } from '@/core/simulation/memory/storeMemory';

export class MemoryConsolidationSystem implements System {
  readonly id = 'memory_consolidation';
  readonly priority = 220;
  readonly phase = 'post';

  private bound = false;

  bind(world: World, eventBus: EventBus): void {
    if (this.bound) {
      return;
    }

    eventBus.subscribe('day.changed', () => {
      this.runConsolidationPass(world);
    });

    this.bound = true;
  }

  execute(_context: SystemContext): void {
    // Event-driven via bind().
  }

  private runConsolidationPass(world: World): void {
    const now = {
      day: world.clock.day,
      phase: world.clock.phase,
      tick: world.clock.tick,
    };

    for (const [entityId, memory] of world.components.memory.query()) {
      const personality = world.components.personality.get(entityId);
      const identity = world.components.identity.get(entityId);
      if (!personality || !identity) {
        continue;
      }

      const participantName = resolveCharacterName(world, identity.characterId);
      world.components.memory.set(
        entityId,
        applyConsolidation(memory, personality, now, participantName),
      );
    }

    world.bumpVersion();
  }
}
