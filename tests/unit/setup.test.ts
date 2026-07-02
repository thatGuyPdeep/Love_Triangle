import { describe, expect, it } from 'vitest';
import { PROJECT_NAME, PROJECT_VERSION } from '@/utils/constants';

describe('project setup', () => {
  it('exposes project constants', () => {
    expect(PROJECT_NAME).toBe('Project Chimera');
    expect(PROJECT_VERSION).toBe('0.0.1');
  });
});
