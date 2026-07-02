import type { CharacterId, EntityId, LocationId } from '@/types';

export type AutonomousActionType = 'idle' | 'move' | 'talk' | 'gossip';

export interface AutonomousAction {
  type: AutonomousActionType;
  targetEntityId?: EntityId;
  targetCharacterId?: CharacterId;
  destinationRoomId?: LocationId;
  score: number;
}

export interface ConversationSession {
  id: string;
  participantEntityIds: [EntityId, EntityId];
  participantCharacterIds: [CharacterId, CharacterId];
  locationId: LocationId;
  turnsRemaining: number;
  nextSpeakerIndex: number;
  startedAtTick: number;
}

export interface RumourState {
  id: string;
  content: string;
  sourceCharacterId: CharacterId;
  subjectCharacterId?: CharacterId;
  originEventId: string;
  confidence: number;
  hopCount: number;
}

export type UtteranceTag = 'compliment' | 'insult' | 'neutral' | 'gossip' | 'accusation';
