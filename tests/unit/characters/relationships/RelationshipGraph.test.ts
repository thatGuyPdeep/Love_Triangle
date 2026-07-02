import { describe, expect, it } from 'vitest';
import {
  applyInteractionToBundle,
  createRelationshipBundle,
  createRelationshipEdge,
  getBaseImpact,
} from '@/characters/relationships';
import type { PersonalityComponent } from '@/core/ecs';

const receiverPersonality: PersonalityComponent = {
  attachment: 'anxious',
  ocean: {
    openness: 0.5,
    conscientiousness: 0.5,
    extraversion: 0.5,
    agreeableness: 0.5,
    neuroticism: 0.8,
  },
  values: {},
  traits: {
    jealousy: 0.5,
    empathy: 0.5,
    confidence: 0.5,
    selfEsteem: 0.5,
    patience: 0.5,
    impulsiveness: 0.5,
    forgiveness: 0.2,
    manipulation: 0.2,
    humour: 0.5,
  },
  primaryLoveLanguage: 'words',
};

describe('RelationshipGraph', () => {
  it('applies insult impact and reduces trust', () => {
    const bundle = createRelationshipBundle({
      outgoing: {
        char_b: createRelationshipEdge('char_b', 'jake', {
          metrics: { trust: 70, love: 60 },
        }),
      },
    });

    const updated = applyInteractionToBundle(
      bundle,
      'char_b',
      'jake',
      'insult',
      receiverPersonality,
      5,
    );

    const edge = updated.outgoing.char_b;
    expect(edge).toBeDefined();
    expect(edge.metrics.trust).toBeLessThan(70);
    expect(edge.interactionCount).toBe(1);
  });

  it('exposes base impact values', () => {
    expect(getBaseImpact('compliment')).toEqual({ trust: 2, love: 1 });
    expect(getBaseImpact('insult').trust).toBe(-5);
  });
});
