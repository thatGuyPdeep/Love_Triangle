export type CharacterId = string;
export type EntityId = string;
export type EventId = string;
export type LocationId = string;

export type Phase = 'morning' | 'afternoon' | 'evening' | 'night';

export interface GameTimestamp {
  day: number;
  phase: Phase;
  tick: number;
}

export interface UISnapshot {
  worldVersion: number;
  timestamp: GameTimestamp;
  scenarioId: string | null;
  isPaused: boolean;
  entityCount: number;
  seed: string;
}

export const INITIAL_TIMESTAMP: GameTimestamp = {
  day: 1,
  phase: 'morning',
  tick: 0,
};

export const EMPTY_SNAPSHOT: UISnapshot = {
  worldVersion: 0,
  timestamp: INITIAL_TIMESTAMP,
  scenarioId: null,
  isPaused: true,
  entityCount: 0,
  seed: '',
};
