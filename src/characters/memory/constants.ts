import type { MemoryType } from './types';

export const MEMORY_CONSTANTS = {
  SALIENCE_THRESHOLD: 0.15,
  ARCHIVE_THRESHOLD: 0.05,
  ACTIVE_CAP: 100,
  DEFAULT_RECALL_MAX: 5,
  DEFAULT_MIN_CONFIDENCE: 0.2,
  FLASHBULB_INTENSITY: 0.8,
  CONSOLIDATION_IMPORTANCE: 0.6,
  CONSOLIDATION_MIN_AGE_DAYS: 2,
  MISREMEMBER_CONFIDENCE_MAX: 0.4,
  MISREMEMBER_VALENCE_MIN: 0.6,
  REINFORCEMENT_BONUS: 0.1,
  BASE_DECAY: {
    episodic: 0.03,
    semantic: 0.005,
    prospective: 0.05,
    flashbulb: 0.001,
  } satisfies Record<MemoryType, number>,
} as const;
