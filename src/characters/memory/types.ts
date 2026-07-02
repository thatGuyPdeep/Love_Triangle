import type { CharacterId, EventId, GameTimestamp, LocationId } from '@/types';

export type MemoryId = string;

export type MemoryType = 'episodic' | 'semantic' | 'prospective' | 'flashbulb';

export type MemorySource = 'experienced' | 'told' | 'overheard' | 'inferred';

export type DistortionFlag =
  | 'attribution_swapped'
  | 'timeline_compressed'
  | 'emotional_exaggeration'
  | 'detail_invented';

export type EmotionTag =
  | 'neutral'
  | 'joy'
  | 'anger'
  | 'fear'
  | 'sadness'
  | 'surprise'
  | 'disgust'
  | 'anxiety';

export interface MemoryRecord {
  id: MemoryId;
  characterId: CharacterId;
  type: MemoryType;
  episodeRef?: EventId;
  summary: string;
  participants: CharacterId[];
  locationId?: LocationId;
  gameTime: GameTimestamp;
  emotionalTag: EmotionTag;
  importance: number;
  confidence: number;
  valence: number;
  source: MemorySource;
  relatedMemoryIds: MemoryId[];
  distortionFlags: DistortionFlag[];
  archived: boolean;
}

export interface MemoryComponent {
  records: MemoryRecord[];
  nextMemoryNumber: number;
}

export interface RecallContext {
  characterId: CharacterId;
  topic?: string;
  participantId?: CharacterId;
  maxItems: number;
  minConfidence: number;
}

export interface MemoryRecallItem {
  memory: MemoryRecord;
  score: number;
}

export interface EncodingContext {
  characterId: CharacterId;
  entityId: string;
  emotionalIntensity: number;
  relationshipDelta: number;
  secretSeverity: number;
  valence: number;
  emotionalTag: EmotionTag;
  participants: CharacterId[];
  locationId?: LocationId;
  episodeRef?: EventId;
  source: MemorySource;
  summaryHint: string;
}
