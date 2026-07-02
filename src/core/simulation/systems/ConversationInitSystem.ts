import { createBehaviorComponent } from '@/core/ecs';
import type { ConversationSession } from '@/characters/autonomy';
import { isCharacterInConversation } from '@/characters/autonomy';
import type { System, SystemContext } from '@/core/simulation/types';

export class ConversationInitSystem implements System {
  readonly id = 'conversation_init';
  readonly priority = 74;
  readonly phase = 'sim';

  execute(context: SystemContext): void {
    const { world, timestamp } = context;
    const startedPairs = new Set<string>();

    for (const [entityId, identity] of world.components.identity.query()) {
      if (world.entities.getType(entityId) !== 'character') {
        continue;
      }

      if (isCharacterInConversation(world, entityId)) {
        continue;
      }

      const behavior = world.components.behavior.get(entityId);
      const action = behavior?.pendingAction;
      if (!action || action.type !== 'talk' || !action.targetEntityId) {
        continue;
      }

      const transform = world.components.transform.get(entityId);
      const targetTransform = world.components.transform.get(action.targetEntityId);
      if (!transform || !targetTransform || transform.roomId !== targetTransform.roomId) {
        continue;
      }

      if (isCharacterInConversation(world, action.targetEntityId)) {
        continue;
      }

      const pairKey = [entityId, action.targetEntityId].sort().join('|');
      if (startedPairs.has(pairKey)) {
        continue;
      }

      const targetIdentity = world.components.identity.get(action.targetEntityId);
      if (!targetIdentity) {
        continue;
      }

      const session: ConversationSession = {
        id: world.createConversationId(),
        participantEntityIds: [entityId, action.targetEntityId],
        participantCharacterIds: [identity.characterId, targetIdentity.characterId],
        locationId: transform.roomId,
        turnsRemaining: 4,
        nextSpeakerIndex: 0,
        startedAtTick: timestamp.tick,
      };

      world.addActiveConversation(session);
      startedPairs.add(pairKey);

      this.clearTalkIntent(world, entityId);
      this.clearTalkIntent(world, action.targetEntityId);
    }

    world.bumpVersion();
  }

  private clearTalkIntent(world: SystemContext['world'], entityId: string): void {
    const behavior = world.components.behavior.get(entityId) ?? createBehaviorComponent();
    if (behavior.pendingAction?.type === 'talk') {
      world.components.behavior.set(entityId, {
        ...behavior,
        pendingAction: null,
        lastActionType: 'talk',
        lastActionTick: world.clock.tick,
      });
    }
  }
}
