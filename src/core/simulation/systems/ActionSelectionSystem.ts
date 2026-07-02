import { buildActionCandidates, isCharacterInConversation, selectBestAction } from '@/characters/autonomy';
import { createBehaviorComponent } from '@/core/ecs';
import type { System, SystemContext } from '@/core/simulation/types';

export class ActionSelectionSystem implements System {
  readonly id = 'action_selection';
  readonly priority = 70;
  readonly phase = 'sim';

  execute(context: SystemContext): void {
    const { world, timestamp } = context;
    const locations = world.getScenarioLocations();

    for (const [entityId] of world.components.identity.query()) {
      if (world.entities.getType(entityId) !== 'character') {
        continue;
      }

      if (isCharacterInConversation(world, entityId)) {
        continue;
      }

      const transform = world.components.transform.get(entityId);
      if (!transform) {
        continue;
      }

      const behavior = world.components.behavior.get(entityId) ?? createBehaviorComponent();
      const candidates = buildActionCandidates(
        world,
        entityId,
        transform.roomId,
        [...locations],
        world.isRumourEnabled(),
      );

      const selected = selectBestAction(world.seed, entityId, timestamp.tick, candidates);
      world.components.behavior.set(entityId, {
        ...behavior,
        pendingAction: selected,
      });
    }

    world.bumpVersion();
  }
}
