export const MINUTES_PER_TICK = 1;

export const PHASE_BOUNDARIES = {
  morning: { start: 360, end: 719 },
  afternoon: { start: 720, end: 1079 },
  evening: { start: 1080, end: 1319 },
  night: { start: 1320, end: 1439 },
} as const;

export const DAY_START_MINUTE = 360;
