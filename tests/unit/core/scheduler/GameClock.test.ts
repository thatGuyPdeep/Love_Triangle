import { describe, expect, it } from 'vitest';
import { advanceClock, phaseFromMinute } from '@/core/scheduler';

describe('GameClock', () => {
  it('maps minutes to phases', () => {
    expect(phaseFromMinute(360)).toBe('morning');
    expect(phaseFromMinute(720)).toBe('afternoon');
    expect(phaseFromMinute(1080)).toBe('evening');
    expect(phaseFromMinute(1320)).toBe('night');
    expect(phaseFromMinute(0)).toBe('night');
  });

  it('advances from morning into afternoon', () => {
    const clock = {
      day: 1,
      phase: 'morning' as const,
      tick: 359,
      minuteOfDay: 719,
      paused: true,
      speed: 1 as const,
    };

    const result = advanceClock(clock);
    expect(result.phaseChanged).toBe(true);
    expect(clock.phase).toBe('afternoon');
    expect(clock.minuteOfDay).toBe(720);
  });

  it('increments day at dawn', () => {
    const clock = {
      day: 1,
      phase: 'night' as const,
      tick: 100,
      minuteOfDay: 359,
      paused: true,
      speed: 1 as const,
    };

    const result = advanceClock(clock);
    expect(result.dayIncremented).toBe(true);
    expect(clock.day).toBe(2);
    expect(clock.phase).toBe('morning');
    expect(clock.minuteOfDay).toBe(360);
  });
});
