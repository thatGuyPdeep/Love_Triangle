import type { GameTimestamp } from '@/types';
import type { PlayerActionRecord, PlayerKnowledgeEntry } from './types';

export function createPlayerKnowledgeEntry(
  factId: string,
  description: string,
  timestamp: GameTimestamp,
  learnedVia: PlayerKnowledgeEntry['learnedVia'],
  isVerified: boolean,
  sourceEventId?: string,
): PlayerKnowledgeEntry {
  return {
    factId,
    description,
    learnedVia,
    timestamp: { ...timestamp },
    isVerified,
    sourceEventId,
  };
}

export function createPlayerActionRecord(
  id: string,
  intent: PlayerActionRecord['intent'],
  queuedAtTick: number,
): PlayerActionRecord {
  return {
    id,
    intent,
    queuedAtTick,
    status: 'pending',
  };
}
