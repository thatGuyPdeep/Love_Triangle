import { createHash } from 'node:crypto';
import type { WorldState } from './types';
import { stableStringify } from '@/utils/stableStringify';

export function computeWorldHash(state: WorldState): string {
  return createHash('sha256').update(stableStringify(state)).digest('hex');
}
