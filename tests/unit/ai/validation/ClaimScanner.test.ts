import { describe, expect, it } from 'vitest';
import { claimScanner } from '@/ai/validation';

describe('ClaimScanner', () => {
  it('flags lines that reference prohibited secret content', () => {
    const result = claimScanner.scan(
      'I know Jake has hidden debt; his lifestyle is a lie.',
      [],
      ['Hidden debt; lifestyle more successful than reality'],
    );

    expect(result.ok).toBe(false);
    expect(result.violations.length).toBeGreaterThan(0);
  });

  it('allows lines with no prohibited references', () => {
    const result = claimScanner.scan(
      'Can we talk about how distant things feel lately?',
      [{ id: 'f1', content: 'Things feel distant', confidence: 0.5, provenance: { channel: 'observation' }, acquiredAt: { day: 1, phase: 'morning', tick: 1 } }],
      ['Hidden debt; lifestyle more successful than reality'],
    );

    expect(result.ok).toBe(true);
  });
});
