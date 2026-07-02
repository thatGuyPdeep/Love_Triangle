import type { PersonalityComponent } from '@/core/ecs';
import type { InteractionImpactType, MetricDelta } from './types';

const BASE_IMPACTS: Record<InteractionImpactType, MetricDelta> = {
  compliment: { trust: 2, love: 1 },
  insult: { trust: -5, love: -3, suspicion: 2 },
  betrayal_witnessed: { trust: -15, love: -8, suspicion: 10 },
  secret_discovered: { trust: -20, love: -5, suspicion: 15 },
  confession_accepted: { trust: 5, love: 10, suspicion: -5 },
  confession_rejected: { trust: -3, love: -5 },
  favor_done: { trust: 4, love: 2 },
  rumour_believed_negative: { trust: -8, love: -4, suspicion: 6 },
};

export function getBaseImpact(type: InteractionImpactType): MetricDelta {
  return { ...BASE_IMPACTS[type] };
}

export function applyPersonalityToDelta(
  delta: number,
  receiver: PersonalityComponent,
  metric: keyof MetricDelta,
): number {
  let value = delta;

  if (value < 0) {
    value *= 1 + receiver.ocean.neuroticism * 0.3;
    value *= 1 - receiver.traits.forgiveness * 0.4;
  }

  if (value > 0 && (metric === 'trust' || metric === 'love')) {
    value *= 1 - receiver.ocean.agreeableness * 0.1;
  }

  return value;
}

export function scaleDeltaForAttachment(
  delta: number,
  attachment: PersonalityComponent['attachment'],
  metric: 'trust' | 'love',
): number {
  const multipliers: Record<
    PersonalityComponent['attachment'],
    { trust: number; love: number }
  > = {
    secure: { trust: 1, love: 1 },
    anxious: { trust: 1.2, love: 1.3 },
    avoidant: { trust: 0.8, love: 0.7 },
    fearful: { trust: 1.4, love: 1.5 },
  };

  return delta * multipliers[attachment][metric];
}

export function applyImpactToMetrics(
  base: MetricDelta,
  receiver: PersonalityComponent,
): MetricDelta {
  const result: MetricDelta = {};

  for (const [key, rawDelta] of Object.entries(base) as [keyof MetricDelta, number][]) {
    let delta = rawDelta;

    if (key === 'trust' || key === 'love') {
      delta = scaleDeltaForAttachment(delta, receiver.attachment, key);
    }

    result[key] = applyPersonalityToDelta(delta, receiver, key);
  }

  return result;
}
