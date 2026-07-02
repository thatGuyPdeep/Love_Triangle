import type { CharacterDefinition } from '../../../types';

export const jake: CharacterDefinition = {
  id: 'jake',
  name: 'Jake',
  age: 30,
  role: 'freelancer',
  portraitId: 'jake',
  spawn: { locationId: 'cafe_main', position: { x: 1.5, y: 0, z: 0.5 } },
  personality: {
    attachment: 'avoidant',
    ocean: {
      openness: 0.45,
      conscientiousness: 0.55,
      extraversion: 0.65,
      agreeableness: 0.4,
      neuroticism: 0.5,
    },
    values: { honesty: 40, freedom: 55, security: 80, loyalty: 60, status: 90 },
    traits: {
      jealousy: 0.55,
      empathy: 0.35,
      confidence: 0.75,
      selfEsteem: 0.6,
      patience: 0.4,
      impulsiveness: 0.55,
      forgiveness: 0.35,
      manipulation: 0.5,
      humour: 0.7,
    },
    primaryLoveLanguage: 'acts_of_service',
    secondaryLoveLanguage: 'gifts',
  },
  emotion: { moodLabel: 'Content', valence: 0.2, arousal: 0.3, stress: 0.4 },
  goals: {
    longTerm: [
      {
        id: 'jake_lt_image',
        description: 'Maintain image of success',
        priority: 1,
        type: 'long_term',
      },
    ],
  },
  secrets: [
    {
      id: 'jake_secret_debt',
      type: 'debt',
      content: 'Hidden debt; lifestyle more successful than reality',
      severity: 0.85,
      stressPerDayHidden: 0.1,
      knownBy: [],
    },
  ],
};
