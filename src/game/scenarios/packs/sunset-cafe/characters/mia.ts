import type { CharacterDefinition } from '../../../types';

export const mia: CharacterDefinition = {
  id: 'mia',
  name: 'Mia',
  age: 27,
  role: 'regular',
  portraitId: 'mia',
  spawn: { locationId: 'apartment_lobby', position: { x: 0.5, y: 0, z: 0 } },
  personality: {
    attachment: 'fearful',
    ocean: {
      openness: 0.8,
      conscientiousness: 0.45,
      extraversion: 0.75,
      agreeableness: 0.35,
      neuroticism: 0.68,
    },
    values: { honesty: 35, freedom: 65, security: 40, loyalty: 30, status: 95, adventure: 80 },
    traits: {
      jealousy: 0.5,
      empathy: 0.4,
      confidence: 0.7,
      selfEsteem: 0.55,
      patience: 0.35,
      impulsiveness: 0.65,
      forgiveness: 0.3,
      manipulation: 0.85,
      humour: 0.6,
    },
    primaryLoveLanguage: 'gifts',
    secondaryLoveLanguage: 'words',
  },
  emotion: { moodLabel: 'Excited', valence: 0.25, arousal: 0.55, stress: 0.25 },
  goals: {
    longTerm: [
      {
        id: 'mia_lt_status',
        description: 'Increase social capital in the group',
        priority: 1,
        type: 'long_term',
      },
    ],
  },
  secrets: [
    {
      id: 'mia_secret_gossip',
      type: 'ambition',
      content: 'Deliberately spreads selective truths to shape alliances',
      severity: 0.55,
      stressPerDayHidden: 0.04,
      knownBy: [],
    },
  ],
};
