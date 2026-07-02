import { getCoLocatedCharacterIds, seededUnitRandom } from '@/characters/autonomy';
import type { RumourState } from '@/characters/autonomy';
import type { System, SystemContext } from '@/core/simulation/types';

export class RumourSpreadSystem implements System {
  readonly id = 'rumour_spread';
  readonly priority = 78;
  readonly phase = 'sim';

  execute(context: SystemContext): void {
    const { world, eventBus, eventFactory, timestamp } = context;

    if (!world.isRumourEnabled()) {
      return;
    }

    for (const [entityId, identity] of world.components.identity.query()) {
      if (world.entities.getType(entityId) !== 'character') {
        continue;
      }

      const behavior = world.components.behavior.get(entityId);
      const action = behavior?.pendingAction;
      if (!behavior || !action || action.type !== 'gossip' || !action.targetEntityId) {
        continue;
      }

      const targetIdentity = world.components.identity.get(action.targetEntityId);
      if (!targetIdentity) {
        continue;
      }

      const roomId = world.components.transform.get(entityId)?.roomId ?? '';
      const listeners = getCoLocatedCharacterIds(world, roomId).filter(
        (entry) => entry.entityId !== entityId && entry.entityId !== action.targetEntityId,
      );
      if (listeners.length === 0) {
        continue;
      }
      const listener = listeners[0];

      const content = `Something questionable about ${targetIdentity.name}`;
      const rumourId = world.createRumourId();
      const createdEvent = eventFactory.create({
        type: 'rumour.created',
        timestamp,
        actors: [identity.characterId],
        locationId: world.components.transform.get(entityId)?.roomId ?? '',
        payload: {
          rumourId,
          content,
          sourceCharacterId: identity.characterId,
          subjectCharacterId: targetIdentity.characterId,
        },
        dramaWeight: 0.5,
      });

      world.recordEvent(createdEvent);
      eventBus.emit(createdEvent);

      const rumour: RumourState = {
        id: rumourId,
        content,
        sourceCharacterId: identity.characterId,
        subjectCharacterId: targetIdentity.characterId,
        originEventId: createdEvent.id,
        confidence: 0.55,
        hopCount: 0,
      };

      world.addRumour(rumour);
      this.spreadToListener(context, rumour, entityId, listener.entityId);

      world.components.behavior.set(entityId, {
        ...behavior,
        pendingAction: null,
        lastActionType: 'gossip',
        lastActionTick: timestamp.tick,
      });
    }

    world.bumpVersion();
  }

  private spreadToListener(
    context: SystemContext,
    rumour: RumourState,
    sourceEntityId: string,
    listenerEntityId: string,
  ): void {
    const { world, eventBus, eventFactory, timestamp } = context;
    const listenerIdentity = world.components.identity.get(listenerEntityId);
    const sourceIdentity = world.components.identity.get(sourceEntityId);
    if (!listenerIdentity || !sourceIdentity) {
      return;
    }

    const spreadEvent = eventFactory.create({
      type: 'rumour.spread',
      timestamp,
      actors: [sourceIdentity.characterId],
      witnesses: [listenerIdentity.characterId],
      locationId: world.components.transform.get(listenerEntityId)?.roomId ?? '',
      payload: {
        rumourId: rumour.id,
        toCharacterId: listenerIdentity.characterId,
        confidence: rumour.confidence,
      },
      causalParentId: rumour.originEventId,
      dramaWeight: 0.35,
    });

    world.recordEvent(spreadEvent);
    eventBus.emit(spreadEvent);

    const personality = world.components.personality.get(listenerEntityId);
    const bundle = world.components.relationship.get(listenerEntityId);
    const trust = bundle?.outgoing[sourceEntityId]?.metrics.trust ?? 50;
    const neuroticism = personality?.ocean.neuroticism ?? 0.5;
    const acceptProb = (trust / 100) * 0.5 + neuroticism * 0.2;
    const roll = seededUnitRandom(world.seed, `${rumour.id}:${listenerIdentity.characterId}`);

    if (roll < acceptProb) {
      const believedEvent = eventFactory.create({
        type: 'rumour.believed',
        timestamp,
        actors: [listenerIdentity.characterId],
        payload: {
          rumourId: rumour.id,
          content: rumour.content,
          sourceCharacterId: sourceIdentity.characterId,
        },
        causalParentId: spreadEvent.id,
        dramaWeight: 0.55,
      });
      world.recordEvent(believedEvent);
      eventBus.emit(believedEvent);
    } else {
      const rejectedEvent = eventFactory.create({
        type: 'rumour.rejected',
        timestamp,
        actors: [listenerIdentity.characterId],
        payload: { rumourId: rumour.id },
        causalParentId: spreadEvent.id,
        dramaWeight: 0.2,
      });
      world.recordEvent(rejectedEvent);
      eventBus.emit(rejectedEvent);
    }
  }
}
