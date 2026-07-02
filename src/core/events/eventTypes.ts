import type { CharacterId, EventId, LocationId, Phase } from '@/types';

export type SimEventType =
  | 'simulation.tick'
  | 'phase.changed'
  | 'day.changed'
  | 'conversation.started'
  | 'conversation.utterance'
  | 'conversation.ended'
  | 'relationship.changed'
  | 'relationship.threshold_crossed'
  | 'memory.formed'
  | 'memory.distorted'
  | 'rumour.created'
  | 'rumour.spread'
  | 'rumour.believed'
  | 'rumour.rejected'
  | 'secret.revealed'
  | 'secret.stress_peak'
  | 'knowledge.gained'
  | 'player.action'
  | 'player.action_rejected'
  | 'player.lie_detected'
  | 'character.moved'
  | 'character.emotion_spike';

export type EventVisibility = 'public' | 'private' | 'secret';

export interface GameTimestamp {
  day: number;
  phase: Phase;
  tick: number;
}

export type SimEventPayload = Record<string, unknown>;

export interface SimEvent {
  id: EventId;
  type: SimEventType;
  timestamp: GameTimestamp;
  actors: CharacterId[];
  witnesses: CharacterId[];
  locationId: LocationId;
  payload: SimEventPayload;
  causalParentId?: EventId;
  visibility: EventVisibility;
  dramaWeight: number;
}

export interface CreateSimEventInput {
  type: SimEventType;
  timestamp: GameTimestamp;
  actors?: CharacterId[];
  witnesses?: CharacterId[];
  locationId?: LocationId;
  payload?: SimEventPayload;
  causalParentId?: EventId;
  visibility?: EventVisibility;
  dramaWeight?: number;
}

export const MAJOR_EVENT_THRESHOLD = 0.6;

export function isMajorSimEvent(event: SimEvent): boolean {
  return (
    event.dramaWeight >= MAJOR_EVENT_THRESHOLD ||
    event.type === 'secret.revealed' ||
    event.type === 'relationship.threshold_crossed'
  );
}

export function defaultDramaWeight(type: SimEventType): number {
  switch (type) {
    case 'secret.revealed':
    case 'player.lie_detected':
    case 'relationship.threshold_crossed':
      return 0.9;
    case 'rumour.believed':
      return 0.6;
    case 'relationship.changed':
    case 'player.action':
      return 0.4;
    case 'simulation.tick':
    case 'phase.changed':
    case 'day.changed':
      return 0;
    default:
      return 0.2;
  }
}
