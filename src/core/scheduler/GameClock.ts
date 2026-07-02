import type { Phase } from '@/types';
import { DAY_START_MINUTE, MINUTES_PER_TICK, PHASE_BOUNDARIES } from './constants';

export function phaseFromMinute(minuteOfDay: number): Phase {
  if (
    minuteOfDay >= PHASE_BOUNDARIES.morning.start &&
    minuteOfDay <= PHASE_BOUNDARIES.morning.end
  ) {
    return 'morning';
  }
  if (
    minuteOfDay >= PHASE_BOUNDARIES.afternoon.start &&
    minuteOfDay <= PHASE_BOUNDARIES.afternoon.end
  ) {
    return 'afternoon';
  }
  if (
    minuteOfDay >= PHASE_BOUNDARIES.evening.start &&
    minuteOfDay <= PHASE_BOUNDARIES.evening.end
  ) {
    return 'evening';
  }
  return 'night';
}

export interface ClockAdvanceResult {
  dayIncremented: boolean;
  phaseChanged: boolean;
  previousPhase: Phase;
  nextPhase: Phase;
}

export interface MutableClock {
  day: number;
  phase: Phase;
  tick: number;
  minuteOfDay: number;
  paused: boolean;
  speed: 0 | 1 | 2 | 4 | 8;
}

export function advanceClock(clock: MutableClock): ClockAdvanceResult {
  const previousPhase = clock.phase;

  clock.tick += 1;
  clock.minuteOfDay = (clock.minuteOfDay + MINUTES_PER_TICK) % 1440;
  clock.phase = phaseFromMinute(clock.minuteOfDay);

  let dayIncremented = false;
  if (clock.minuteOfDay === DAY_START_MINUTE) {
    clock.day += 1;
    dayIncremented = true;
  }

  return {
    dayIncremented,
    phaseChanged: previousPhase !== clock.phase,
    previousPhase,
    nextPhase: clock.phase,
  };
}

export function timestampFromClock(clock: MutableClock) {
  return {
    day: clock.day,
    phase: clock.phase,
    tick: clock.tick,
  };
}
