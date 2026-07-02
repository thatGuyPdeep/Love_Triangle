import { describe, expect, it } from 'vitest';
import { computeSalience, passesSalienceFilter } from '@/characters/memory';

describe('salience filter', () => {
  it('rejects low-salience noise', () => {
    expect(
      passesSalienceFilter({
        emotionalIntensity: 0.1,
        relationshipDelta: 0.05,
        secretSeverity: 0,
      }),
    ).toBe(false);
  });

  it('accepts salient insult-level events', () => {
    expect(
      passesSalienceFilter({
        emotionalIntensity: 0.65,
        relationshipDelta: 0.5,
        secretSeverity: 0,
      }),
    ).toBe(true);
    expect(computeSalience({
      emotionalIntensity: 0.65,
      relationshipDelta: 0.5,
      secretSeverity: 0,
    })).toBeGreaterThan(0.15);
  });
});
