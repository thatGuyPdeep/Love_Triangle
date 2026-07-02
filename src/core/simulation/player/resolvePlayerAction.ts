import {
  KNOWLEDGE_CONFIDENCE,
  computeInfluenceScore,
  outcomeFromScore,
  type InfluenceOutcome,
  type PlayerIntent,
} from '@/game/player';
import type { EventBus, EventFactory } from '@/core/events';
import type { World } from '@/core/world';
import type { EntityId } from '@/types';
import { resolveEntityByCharacterId } from '@/core/simulation/memory/storeMemory';

export interface ResolvePlayerActionResult {
  outcome: InfluenceOutcome;
  influenceScore: number;
  knowledgeEventId?: string;
}

export function resolvePlayerAction(
  world: World,
  eventFactory: EventFactory,
  eventBus: EventBus,
  intent: PlayerIntent,
  targetCharacterId: string,
  causalParentId?: string,
): ResolvePlayerActionResult {
  const targetEntityId = resolveEntityByCharacterId(world, targetCharacterId);
  if (!targetEntityId) {
    return { outcome: 'rejected', influenceScore: 0 };
  }

  const personality = world.components.personality.get(targetEntityId);
  if (!personality) {
    return { outcome: 'rejected', influenceScore: 0 };
  }

  const emotion = world.components.emotion.get(targetEntityId);
  const goal = world.components.goal.get(targetEntityId);
  const influenceScore = computeInfluenceScore(intent, personality, emotion, goal);
  const outcome = outcomeFromScore(influenceScore);

  const playerActionEvent = eventFactory.create({
    type: 'player.action',
    timestamp: timestampFromWorld(world),
    actors: ['player'],
    payload: {
      intentType: intent.type,
      targetCharacterId,
      subject: intent.subject,
      subjectCharacterId: intent.subjectCharacterId,
      influenceScore,
      outcome,
      rawInput: intent.rawInput,
    },
    causalParentId,
    dramaWeight: outcome === 'rejected' ? 0.2 : 0.5,
  });

  world.recordEvent(playerActionEvent);
  eventBus.emit(playerActionEvent);

  if (outcome === 'rejected') {
    return { outcome, influenceScore };
  }

  const knowledgeEventId = emitKnowledgeGained(
    world,
    eventFactory,
    eventBus,
    intent,
    targetCharacterId,
    targetEntityId,
    outcome,
    playerActionEvent.id,
  );

  return { outcome, influenceScore, knowledgeEventId };
}

function emitKnowledgeGained(
  world: World,
  eventFactory: EventFactory,
  eventBus: EventBus,
  intent: PlayerIntent,
  targetCharacterId: string,
  targetEntityId: EntityId,
  outcome: InfluenceOutcome,
  parentEventId: string,
): string {
  const factId = buildFactId(intent, targetCharacterId, world.clock.tick);
  const confidence = KNOWLEDGE_CONFIDENCE[outcome];
  const description = buildFactDescription(intent);

  const event = eventFactory.create({
    type: 'knowledge.gained',
    timestamp: timestampFromWorld(world),
    actors: [targetCharacterId],
    locationId: world.components.transform.get(targetEntityId)?.roomId ?? '',
    payload: {
      characterId: targetCharacterId,
      factId,
      channel: 'player_message',
      confidence,
      subject: intent.subject,
      subjectCharacterId: intent.subjectCharacterId,
      description,
      intentType: intent.type,
    },
    causalParentId: parentEventId,
    dramaWeight: 0.25,
  });

  world.recordEvent(event);
  eventBus.emit(event);
  return event.id;
}

function buildFactId(intent: PlayerIntent, targetCharacterId: string, tick: number): string {
  const subjectSlug = (intent.subjectCharacterId ?? intent.subject ?? 'fact')
    .toLowerCase()
    .replace(/\s+/g, '_')
    .slice(0, 32);
  return `fact_${targetCharacterId}_${subjectSlug}_t${String(tick)}`;
}

function buildFactDescription(intent: PlayerIntent): string {
  if (intent.type === 'rumour') {
    return `Heard from the player: ${intent.subject ?? 'a rumour'}`;
  }
  if (intent.type === 'comfort') {
    return 'The player offered comfort and support.';
  }
  if (intent.type === 'ask') {
    return `The player asked about ${intent.subject ?? 'something'}.`;
  }
  return `The player said: ${intent.subject ?? 'something important'}`;
}

function timestampFromWorld(world: World) {
  return {
    day: world.clock.day,
    phase: world.clock.phase,
    tick: world.clock.tick,
  };
}
