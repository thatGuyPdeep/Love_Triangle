import type { EventBus, EventFactory, SimEvent } from '@/core/events';
import type { World } from '@/core/world';
import { getCoLocatedCharacterIds } from '@/characters/autonomy';
import type { System, SystemContext } from '@/core/simulation/types';

export class PerceptionSystem implements System {
  readonly id = 'perception';
  readonly priority = 92;
  readonly phase = 'post';

  private bound = false;

  bind(world: World, eventBus: EventBus, eventFactory: EventFactory): void {
    if (this.bound) {
      return;
    }

    const handler = (event: SimEvent) => {
      this.handlePerception(world, eventBus, eventFactory, event);
    };

    eventBus.subscribe('conversation.utterance', handler);
    eventBus.subscribe('conversation.started', handler);
    eventBus.subscribe('character.moved', handler);

    this.bound = true;
  }

  execute(_context: SystemContext): void {
    // Event-driven via bind().
  }

  private handlePerception(
    world: World,
    eventBus: EventBus,
    eventFactory: EventFactory,
    event: SimEvent,
  ): void {
    const location = world.getScenarioLocations().find((entry) => entry.id === event.locationId);
    if (!location || location.privacy === 'private') {
      return;
    }

    const present = getCoLocatedCharacterIds(world, event.locationId);
    const actorSet = new Set(event.actors);

    for (const witness of present) {
      if (actorSet.has(witness.characterId)) {
        continue;
      }

      const knowledgeEvent = eventFactory.create({
        type: 'knowledge.gained',
        timestamp: {
          day: world.clock.day,
          phase: world.clock.phase,
          tick: world.clock.tick,
        },
        actors: [witness.characterId],
        locationId: event.locationId,
        payload: {
          characterId: witness.characterId,
          factId: `witness_${event.id}_${witness.characterId}`,
          channel: 'observation',
          confidence: location.privacy === 'public' ? 0.55 : 0.4,
          observedEventType: event.type,
          description: `Witnessed ${event.type} nearby`,
        },
        causalParentId: event.id,
        dramaWeight: 0.15,
      });

      world.recordEvent(knowledgeEvent);
      eventBus.emit(knowledgeEvent);
    }
  }
}
