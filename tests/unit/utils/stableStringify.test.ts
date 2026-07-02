import { describe, expect, it } from 'vitest';
import { stableStringify } from '@/utils/stableStringify';

describe('stableStringify', () => {
  it('sorts object keys for deterministic output', () => {
    const a = stableStringify({ b: 1, a: 2 });
    const b = stableStringify({ a: 2, b: 1 });

    expect(a).toBe(b);
  });
});
