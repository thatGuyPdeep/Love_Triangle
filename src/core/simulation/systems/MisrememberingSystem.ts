import type { EventBus } from '@/core/events';
import type { World } from '@/core/world';
import type { System, SystemContext } from '@/core/simulation/types';
import { applyMisremembering } from '@/characters/memory';

export class MisrememberingSystem implements System {
  readonly id = 'memory_misremembering';
  readonly priority = 210;
  readonly phase = 'post';

  private bound = false;

  bind(world: World, eventBus: EventBus): void {
    if (this.bound) {
      return;
    }

    eventBus.subscribe('day.changed', () => {
      this.runMisrememberingPass(world);
    });

    this.bound = true;
  }

  execute(_context: SystemContext): void {
    // Event-driven via bind().
  }

  private runMisrememberingPass(world: World): void {
    for (const [entityId, memory] of world.components.memory.query()) {
      const personality = world.components.personality.get(entityId);
      if (!personality) {
        continue;
      }

      world.components.memory.set(
        entityId,
        applyMisremembering(memory, personality, world.seed),
      );
    }

    world.bumpVersion();
  }
}
