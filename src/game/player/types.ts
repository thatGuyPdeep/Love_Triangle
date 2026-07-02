import type { CharacterId, EventId, GameTimestamp } from '@/types';

export type PlayerIntentType =
  | 'inform'
  | 'ask'
  | 'rumour'
  | 'comfort'
  | 'accuse'
  | 'mediate'
  | 'unknown';

export interface PlayerIntent {
  type: PlayerIntentType;
  targetCharacterIds: CharacterId[];
  subject?: string;
  subjectCharacterId?: CharacterId;
  claimedTruth?: boolean;
  emotionalTone?: string;
  rawInput: string;
  parseConfidence: number;
}

export type QueuedPlayerActionStatus = 'pending' | 'processing' | 'resolved' | 'failed';

export interface QueuedPlayerAction {
  id: string;
  intent: PlayerIntent;
  queuedAtTick: number;
  status: QueuedPlayerActionStatus;
}

export type InfluenceOutcome = 'accepted' | 'partial' | 'rejected';

export interface PlayerKnowledgeEntry {
  factId: string;
  description: string;
  learnedVia: 'observation' | 'message' | 'ui_summary';
  timestamp: GameTimestamp;
  isVerified: boolean;
  sourceEventId?: EventId;
}

export interface PlayerActionRecord {
  id: string;
  intent: PlayerIntent;
  queuedAtTick: number;
  resolvedAtTick?: number;
  outcome?: InfluenceOutcome;
  status: QueuedPlayerActionStatus;
  rejectionReason?: string;
}

export interface ParsePlayerIntentResult {
  intent: PlayerIntent;
  error?: string;
}
