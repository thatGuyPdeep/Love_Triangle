import type { EventBus, EventFactory } from '@/core/events';
import type { World } from '@/core/world';
import type { System, SystemContext } from '@/core/simulation/types';
import {
  applyFamiliarityForCoLocatedCharacters,
  applyInteractionImpact,
  parseUtteranceImpact,
} from '@/core/simulation/relationship/applyRelationshipImpact';

export class RelationshipUpdateSystem implements System {
  readonly id = 'relationship_update';
  readonly priority = 100;
  readonly phase = 'post';

  private bound = false;

  bind(world: World, eventBus: EventBus, eventFactory: EventFactory): void {
    if (this.bound) {
      return;
    }

    eventBus.subscribe('conversation.utterance', (event) => {
      const params = parseUtteranceImpact(world, event);
      if (!params) {
        return;
      }

      applyInteractionImpact(world, eventFactory, eventBus, params);
    });

    this.bound = true;
  }

  execute(context: SystemContext): void {
    applyFamiliarityForCoLocatedCharacters(context.world);
  }
}
