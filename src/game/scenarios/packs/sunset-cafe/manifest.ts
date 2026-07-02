import type { ScenarioManifest, PressureConfig } from '../../types';

export const sunsetCafeManifest: ScenarioManifest = {
  id: 'sunset-cafe',
  version: '1.0.0',
  title: 'The Sunset Café Triangle',
  description:
    'Four friends. One café. A love triangle that emerges from personality, secrets, and rumour.',
  days: 5,
  playerFraming:
    "You're friends with all of them. They text you when they're upset. They trust you — mostly. What you say shapes what they believe. You can't control how they feel.",
  pressure: {
    rumourEnabledDay: 2,
    jealousyMultiplier: 1.2,
    debtRevealPressureDay: 4,
    miaManipulationBias: 1.3,
  } satisfies PressureConfig,
};
