import type { EmotionComponent, GoalComponent, PersonalityComponent } from '@/core/ecs';
import type { PlayerIntent } from './types';
import { PLAYER_CHANNEL_TRUST, PLAYER_INFLUENCE_THRESHOLDS } from './constants';
import type { InfluenceOutcome } from './types';

export function computeGoalAlignment(intent: PlayerIntent, goal: GoalComponent | undefined): number {
  if (!goal?.current || !intent.subject) {
    return 0.5;
  }

  const subject = intent.subject.toLowerCase();
  const goalText = goal.current.description.toLowerCase();
  const tokens = subject.split(/\s+/).filter((token) => token.length > 3);

  if (goalText.includes(subject)) {
    return 0.85;
  }

  if (tokens.some((token) => goalText.includes(token))) {
    return 0.7;
  }

  return 0.4;
}

export function computeMoodReceptivity(emotion: EmotionComponent | undefined): number {
  if (!emotion) {
    return 0.5;
  }

  switch (emotion.moodLabel) {
    case 'Angry':
    case 'Anxious':
    case 'Hurt':
      return 0.3;
    case 'Happy':
    case 'Content':
    case 'Excited':
      return 0.8;
    default:
      return 0.55;
  }
}

export function computeInfluenceScore(
  intent: PlayerIntent,
  personality: PersonalityComponent,
  emotion: EmotionComponent | undefined,
  goal: GoalComponent | undefined,
): number {
  const agreeableness = personality.ocean.agreeableness;
  const goalAlignment = computeGoalAlignment(intent, goal);
  const moodReceptivity = computeMoodReceptivity(emotion);

  let score =
    PLAYER_CHANNEL_TRUST * 0.4 +
    agreeableness * 0.2 +
    goalAlignment * 0.3 +
    moodReceptivity * 0.1;

  if (intent.type === 'rumour' || intent.claimedTruth === false) {
    score *= 0.85;
  }

  if (intent.type === 'comfort') {
    score += 0.05;
  }

  return Math.max(0, Math.min(1, score));
}

export function outcomeFromScore(score: number): InfluenceOutcome {
  if (score > PLAYER_INFLUENCE_THRESHOLDS.ACCEPTED) {
    return 'accepted';
  }
  if (score >= PLAYER_INFLUENCE_THRESHOLDS.PARTIAL) {
    return 'partial';
  }
  return 'rejected';
}
