import { describe, expect, it } from 'vitest';
import { outputValidator } from '@/ai/validation';

describe('OutputValidator', () => {
  it('parses valid dialogue JSON', () => {
    const parsed = outputValidator.validateDialogue({
      line: 'Hey. Can we talk?',
      nonVerbal: 'quiet voice',
    });

    expect(parsed.line).toBe('Hey. Can we talk?');
  });

  it('rejects overlong lines', () => {
    expect(() => {
      outputValidator.validateDialogue({ line: 'x'.repeat(501) });
    }).toThrow();
  });
});
