import type { WorldState } from './types';
import { stableStringify } from '@/utils/stableStringify';

export async function computeWorldHash(state: WorldState): Promise<string> {
  const data = new TextEncoder().encode(stableStringify(state));
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return bufferToHex(hashBuffer);
}

function bufferToHex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}
