import {
  resolveUtteranceTag,
  utteranceTextForTag,
  type ConversationSession,
} from '@/characters/autonomy';
import type { System, SystemContext } from '@/core/simulation/types';

export class AutonomousDialogueSystem implements System {
  readonly id = 'autonomous_dialogue';
  readonly priority = 76;
  readonly phase = 'sim';

  execute(context: SystemContext): void {
    const { world } = context;
    const sessions = [...world.getActiveConversations()];

    for (const session of sessions) {
      this.processSession(context, session);
    }

    if (sessions.length > 0) {
      world.bumpVersion();
    }
  }

  private processSession(context: SystemContext, session: ConversationSession): void {
    const { world, eventBus, eventFactory, timestamp } = context;

    if (session.turnsRemaining <= 0) {
      this.endConversation(world, eventBus, eventFactory, session, timestamp);
      return;
    }

    if (session.startedAtTick === timestamp.tick) {
      const startEvent = eventFactory.create({
        type: 'conversation.started',
        timestamp,
        actors: [...session.participantCharacterIds],
        locationId: session.locationId,
        payload: {
          conversationId: session.id,
          participants: session.participantCharacterIds,
        },
        dramaWeight: 0.35,
      });
      world.recordEvent(startEvent);
      eventBus.emit(startEvent);
    }

    const speakerIndex = session.nextSpeakerIndex % 2;
    const listenerIndex = speakerIndex === 0 ? 1 : 0;
    const speakerEntityId = session.participantEntityIds[speakerIndex];
    const listenerEntityId = session.participantEntityIds[listenerIndex];
    const speakerCharacterId = session.participantCharacterIds[speakerIndex];

    const bundle = world.components.relationship.get(speakerEntityId);
    const tag = resolveUtteranceTag(bundle, listenerEntityId);
    const text = utteranceTextForTag(tag);

    const utteranceEvent = eventFactory.create({
      type: 'conversation.utterance',
      timestamp,
      actors: [speakerCharacterId],
      locationId: session.locationId,
      payload: {
        conversationId: session.id,
        speakerEntityId,
        listenerEntityId,
        speakerCharacterId,
        listenerCharacterId: session.participantCharacterIds[listenerIndex],
        tags: [tag],
        text,
      },
      dramaWeight: tag === 'insult' || tag === 'accusation' ? 0.45 : 0.25,
    });

    world.recordEvent(utteranceEvent);
    eventBus.emit(utteranceEvent);

    const updated: ConversationSession = {
      ...session,
      turnsRemaining: session.turnsRemaining - 1,
      nextSpeakerIndex: session.nextSpeakerIndex + 1,
    };

    world.setActiveConversations(
      world.getActiveConversations().map((entry) => (entry.id === session.id ? updated : entry)),
    );

    if (updated.turnsRemaining <= 0) {
      this.endConversation(world, eventBus, eventFactory, updated, timestamp);
    }
  }

  private endConversation(
    world: SystemContext['world'],
    eventBus: SystemContext['eventBus'],
    eventFactory: SystemContext['eventFactory'],
    session: ConversationSession,
    timestamp: SystemContext['timestamp'],
  ): void {
    if (!world.getActiveConversations().some((entry) => entry.id === session.id)) {
      return;
    }

    const endEvent = eventFactory.create({
      type: 'conversation.ended',
      timestamp,
      actors: [...session.participantCharacterIds],
      locationId: session.locationId,
      payload: {
        conversationId: session.id,
        reason: 'completed',
      },
      dramaWeight: 0.2,
    });

    world.recordEvent(endEvent);
    eventBus.emit(endEvent);
    world.removeActiveConversation(session.id);
  }
}
