import type { System, SystemContext } from '@/core/simulation/types';
import { mergeGoalStack, planShortTermGoals } from '@/characters/autonomy';

export class GoalPlanningSystem implements System {
  readonly id = 'goal_planning';
  readonly priority = 30;
  readonly phase = 'pre';

  execute(context: SystemContext): void {
    const { world } = context;

    if (context.timestamp.tick % 20 !== 0) {
      return;
    }

    for (const [entityId, identity] of world.components.identity.query()) {
      if (world.entities.getType(entityId) !== 'character') {
        continue;
      }

      const goal = world.components.goal.get(entityId);
      if (!goal) {
        continue;
      }

      const bundle = world.components.relationship.get(entityId);
      const shortTerm = planShortTermGoals(
        identity.characterId,
        identity.name,
        bundle,
        goal,
      );

      world.components.goal.set(entityId, mergeGoalStack(goal, shortTerm));
    }

    world.bumpVersion();
  }
}
