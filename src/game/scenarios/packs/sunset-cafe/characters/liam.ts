import type { CharacterDefinition } from '../../../types';

export const liam: CharacterDefinition = {
  id: 'liam',
  name: 'Liam',
  age: 29,
  role: 'musician',
  portraitId: 'liam',
  spawn: { locationId: 'cafe_main', position: { x: 0, y: 0, z: -1 } },
  personality: {
    attachment: 'secure',
    ocean: {
      openness: 0.7,
      conscientiousness: 0.65,
      extraversion: 0.6,
      agreeableness: 0.75,
      neuroticism: 0.45,
    },
    values: { honesty: 75, freedom: 60, security: 50, loyalty: 85, adventure: 60 },
    traits: {
      jealousy: 0.4,
      empathy: 0.85,
      confidence: 0.65,
      selfEsteem: 0.7,
      patience: 0.7,
      impulsiveness: 0.35,
      forgiveness: 0.75,
      manipulation: 0.15,
      humour: 0.75,
    },
    primaryLoveLanguage: 'quality_time',
    secondaryLoveLanguage: 'physical_touch',
  },
  emotion: { moodLabel: 'Calm', valence: 0.15, arousal: 0.25, stress: 0.2 },
  goals: {
    longTerm: [
      {
        id: 'liam_lt_emma',
        description: 'Explore romance with Emma without destroying the group',
        priority: 1,
        type: 'long_term',
      },
    ],
  },
  secrets: [
    {
      id: 'liam_secret_jake_debt',
      type: 'lie',
      content: 'Knows about Jake financial strain from seeing bills',
      severity: 0.6,
      stressPerDayHidden: 0.05,
      knownBy: [],
    },
  ],
};
