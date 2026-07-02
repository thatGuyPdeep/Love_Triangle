import { describe, expect, it } from 'vitest';
import { deriveRelationshipState } from '@/characters/relationships';
import { DEFAULT_RELATIONSHIP_METRICS } from '@/characters/relationships';

describe('deriveRelationshipState', () => {
  it('returns stable for high trust and low suspicion', () => {
    expect(
      deriveRelationshipState({
        ...DEFAULT_RELATIONSHIP_METRICS,
        trust: 70,
        suspicion: 20,
      }),
    ).toBe('stable');
  });

  it('returns broken for very low trust', () => {
    expect(
      deriveRelationshipState({
        ...DEFAULT_RELATIONSHIP_METRICS,
        trust: 15,
        love: 30,
      }),
    ).toBe('broken');
  });

  it('returns obsessive for low trust and high love', () => {
    expect(
      deriveRelationshipState({
        ...DEFAULT_RELATIONSHIP_METRICS,
        trust: 10,
        love: 60,
      }),
    ).toBe('obsessive');
  });
});
