import type { GoalComponent } from '@/core/ecs';
import type { RelationshipBundleComponent } from '@/characters/relationships';
import type { World } from '@/core/world';
import type { EntityId } from '@/types';
import type { LocationDefinition } from '@/game/scenarios';
import type { AutonomousAction } from './types';
import { pickWeightedIndex } from './random';

const GOAL_WEIGHT = 3.0;
const NEED_WEIGHT = 2.0;
const PERSONALITY_WEIGHT = 1.5;
const RISK_WEIGHT = 2.0;
const REPEAT_PENALTY = 1.0;

export interface ActionCandidate extends AutonomousAction {
  goalAlignment: number;
  needUrgency: number;
  personalityAffinity: number;
  socialRisk: number;
  repeatPenalty: number;
}

export function scoreCandidate(candidate: Omit<ActionCandidate, 'score'>): number {
  return (
    candidate.goalAlignment * GOAL_WEIGHT +
    candidate.needUrgency * NEED_WEIGHT +
    candidate.personalityAffinity * PERSONALITY_WEIGHT -
    candidate.socialRisk * RISK_WEIGHT -
    candidate.repeatPenalty * REPEAT_PENALTY
  );
}

export function buildActionCandidates(
  world: World,
  entityId: EntityId,
  roomId: string,
  locations: LocationDefinition[],
  rumourEnabled: boolean,
): ActionCandidate[] {
  const personality = world.components.personality.get(entityId);
  const goal = world.components.goal.get(entityId);
  const emotion = world.components.emotion.get(entityId);
  const behavior = world.components.behavior.get(entityId);
  const relationship = world.components.relationship.get(entityId);

  if (!personality) {
    return [idleCandidate()];
  }

  const candidates: ActionCandidate[] = [idleCandidate()];
  const location = locations.find((entry) => entry.id === roomId);
  const coLocated = getCoLocatedCharacters(world, entityId, roomId);

  for (const neighbor of getAdjacentRooms(roomId, locations)) {
    candidates.push({
      type: 'move',
      destinationRoomId: neighbor,
      goalAlignment: goalMentionsRoom(goal, neighbor) ? 0.8 : 0.35,
      needUrgency: emotion && emotion.stress > 0.5 ? 0.7 : 0.3,
      personalityAffinity: personality.ocean.openness * 0.6 + 0.2,
      socialRisk: location?.privacy === 'public' ? 0.2 : 0.1,
      repeatPenalty: behavior?.lastActionType === 'move' ? 0.5 : 0,
      score: 0,
    });
  }

  for (const other of coLocated) {
    const edge = relationship?.outgoing[other.entityId];
    const love = edge?.metrics.love ?? 0;
    const trust = edge?.metrics.trust ?? 50;
    const suspicion = edge?.metrics.suspicion ?? 0;

    candidates.push({
      type: 'talk',
      targetEntityId: other.entityId,
      targetCharacterId: other.characterId,
      goalAlignment: goalMentionsCharacter(goal, other.characterId) ? 0.9 : love > 50 ? 0.7 : 0.4,
      needUrgency: love > 60 ? 0.8 : 0.45,
      personalityAffinity: personality.ocean.extraversion * 0.7 + 0.15,
      socialRisk: trust < 30 ? 0.7 : suspicion > 50 ? 0.5 : 0.15,
      repeatPenalty: behavior?.lastActionType === 'talk' ? 0.35 : 0,
      score: 0,
    });
  }

  if (rumourEnabled && personality.ocean.extraversion > 0.45 && coLocated.length > 0) {
    const subject =
      coLocated.find((other) => (relationship?.outgoing[other.entityId]?.metrics.suspicion ?? 0) > 40) ??
      coLocated[0];

    candidates.push({
      type: 'gossip',
      targetEntityId: subject.entityId,
      targetCharacterId: subject.characterId,
      goalAlignment: 0.5,
      needUrgency: personality.traits.manipulation * 0.6 + 0.2,
      personalityAffinity: personality.ocean.extraversion,
      socialRisk: location?.privacy === 'public' ? 0.65 : 0.35,
      repeatPenalty: behavior?.lastActionType === 'gossip' ? 0.6 : 0,
      score: 0,
    });
  }

  return candidates.map((candidate) => ({
    ...candidate,
    score: scoreCandidate(candidate),
  }));
}

export function selectBestAction(
  seed: string,
  entityId: EntityId,
  tick: number,
  candidates: ActionCandidate[],
): AutonomousAction {
  if (candidates.length === 0) {
    return idleCandidate();
  }

  const maxScore = Math.max(...candidates.map((candidate) => candidate.score));
  const top = candidates.filter((candidate) => candidate.score >= maxScore - 0.05);
  const weights = top.map((candidate) => Math.max(0.1, candidate.score + 1));
  const index = pickWeightedIndex(seed, `${entityId}:${String(tick)}`, weights);
  const chosen = top[index] ?? top[0];

  return {
    type: chosen.type,
    targetEntityId: chosen.targetEntityId,
    targetCharacterId: chosen.targetCharacterId,
    destinationRoomId: chosen.destinationRoomId,
    score: chosen.score,
  };
}

function idleCandidate(): ActionCandidate {
  return {
    type: 'idle',
    goalAlignment: 0.2,
    needUrgency: 0.1,
    personalityAffinity: 0.2,
    socialRisk: 0,
    repeatPenalty: 0,
    score: 0,
  };
}

function goalMentionsCharacter(goal: GoalComponent | undefined, characterId: string): boolean {
  const goals = [...(goal?.shortTerm ?? []), ...(goal?.longTerm ?? [])];
  return goals.some((entry) => entry.description.toLowerCase().includes(characterId));
}

function goalMentionsRoom(goal: GoalComponent | undefined, roomId: string): boolean {
  if (!goal?.current) {
    return false;
  }
  return goal.current.description.toLowerCase().includes(roomId.replace('_', ' '));
}

function getAdjacentRooms(roomId: string, locations: LocationDefinition[]): string[] {
  const location = locations.find((entry) => entry.id === roomId);
  return location?.adjacent ?? [];
}

function getCoLocatedCharacters(
  world: World,
  entityId: EntityId,
  roomId: string,
): Array<{ entityId: EntityId; characterId: string }> {
  const results: Array<{ entityId: EntityId; characterId: string }> = [];

  for (const [otherId, transform] of world.components.transform.query()) {
    if (otherId === entityId || transform.roomId !== roomId) {
      continue;
    }
    if (world.entities.getType(otherId) !== 'character') {
      continue;
    }
    const identity = world.components.identity.get(otherId);
    if (identity) {
      results.push({ entityId: otherId, characterId: identity.characterId });
    }
  }

  return results;
}

export function getCoLocatedCharacterIds(
  world: World,
  roomId: string,
): Array<{ entityId: EntityId; characterId: string }> {
  const results: Array<{ entityId: EntityId; characterId: string }> = [];

  for (const [entityId, transform] of world.components.transform.query()) {
    if (transform.roomId !== roomId) {
      continue;
    }
    if (world.entities.getType(entityId) !== 'character') {
      continue;
    }
    const identity = world.components.identity.get(entityId);
    if (identity) {
      results.push({ entityId, characterId: identity.characterId });
    }
  }

  return results;
}

export function isCharacterInConversation(world: World, entityId: EntityId): boolean {
  return world.getActiveConversations().some(
    (session) =>
      session.participantEntityIds[0] === entityId ||
      session.participantEntityIds[1] === entityId,
  );
}

export function resolveUtteranceTag(
  bundle: RelationshipBundleComponent | undefined,
  targetEntityId: EntityId,
): import('./types').UtteranceTag {
  const edge = bundle?.outgoing[targetEntityId];
  if (!edge) {
    return 'neutral';
  }

  if (edge.metrics.trust < 35 || edge.metrics.love < 30) {
    return 'insult';
  }

  if (edge.metrics.love > 60 && edge.metrics.trust > 55) {
    return 'compliment';
  }

  if (edge.metrics.suspicion > 55) {
    return 'accusation';
  }

  return 'neutral';
}

export function utteranceTextForTag(tag: import('./types').UtteranceTag): string {
  switch (tag) {
    case 'compliment':
      return "It's good to see you — I've been thinking about us.";
    case 'insult':
      return 'You could have been more honest with me.';
    case 'accusation':
      return "Something doesn't add up with what you've been saying.";
    case 'gossip':
      return "People are talking, and I thought you should hear it.";
    default:
      return 'Long day. Feels like everyone has something on their mind.';
  }
}
