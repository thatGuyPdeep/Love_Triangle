import type { CharacterDefinition } from '../../../types';

export const emma: CharacterDefinition = {
  id: 'emma',
  name: 'Emma',
  age: 28,
  role: 'barista',
  portraitId: 'emma',
  spawn: { locationId: 'cafe_main', position: { x: -1.5, y: 0, z: 0 } },
  personality: {
    attachment: 'anxious',
    ocean: {
      openness: 0.75,
      conscientiousness: 0.6,
      extraversion: 0.55,
      agreeableness: 0.7,
      neuroticism: 0.72,
    },
    values: { honesty: 85, freedom: 70, security: 45, loyalty: 75, status: 40 },
    traits: {
      jealousy: 0.65,
      empathy: 0.8,
      confidence: 0.5,
      selfEsteem: 0.55,
      patience: 0.45,
      impulsiveness: 0.5,
      forgiveness: 0.6,
      manipulation: 0.2,
      humour: 0.65,
    },
    primaryLoveLanguage: 'quality_time',
    secondaryLoveLanguage: 'words',
  },
  emotion: { moodLabel: 'Anxious', valence: 0.05, arousal: 0.45, stress: 0.35 },
  goals: {
    longTerm: [
      {
        id: 'emma_lt_romance',
        description: 'Clarify romantic future',
        priority: 1,
        type: 'long_term',
      },
    ],
  },
  secrets: [
    {
      id: 'emma_secret_liam',
      type: 'crush',
      content: 'Growing feelings for Liam; not fully admitted even to self',
      severity: 0.7,
      stressPerDayHidden: 0.08,
      knownBy: [],
    },
  ],
};
