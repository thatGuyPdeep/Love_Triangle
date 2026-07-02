import type { World } from '@/core/world';
import { PLAYER_QUEUE_CAP } from './constants';
import type { PlayerIntent } from './types';

export interface IntentValidationResult {
  valid: boolean;
  reason?: string;
}

export function validatePlayerIntent(world: World, intent: PlayerIntent): IntentValidationResult {
  if (intent.type === 'unknown') {
    return { valid: false, reason: 'Could not understand that action.' };
  }

  if (intent.parseConfidence < 0.5) {
    return { valid: false, reason: 'Action was too ambiguous to queue.' };
  }

  if (intent.targetCharacterIds.length === 0) {
    return { valid: false, reason: 'No valid target character found.' };
  }

  for (const characterId of intent.targetCharacterIds) {
    if (!characterExists(world, characterId)) {
      return { valid: false, reason: `${characterId} is not in this scenario.` };
    }
  }

  if (intent.type === 'inform' && !intent.subject) {
    return { valid: false, reason: 'Inform actions need a subject to share.' };
  }

  const pending = world.getPlayerActionQueue().filter((action) => action.status === 'pending');
  if (pending.length >= PLAYER_QUEUE_CAP) {
    return { valid: false, reason: 'Action queue is full. Wait for pending actions to resolve.' };
  }

  return { valid: true };
}

function characterExists(world: World, characterId: string): boolean {
  for (const [, identity] of world.components.identity.query()) {
    if (identity.characterId === characterId) {
      return true;
    }
  }
  return false;
}
