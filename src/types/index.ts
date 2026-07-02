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

export interface Vec3Snapshot {
  x: number;
  y: number;
  z: number;
}

export interface CharacterSnapshot {
  entityId: EntityId;
  characterId: string;
  name: string;
  role: string;
  moodLabel: string;
  currentGoal: string | null;
  secretCount: number;
  roomId: string;
  position: Vec3Snapshot;
}

export interface RelationshipEdgeSnapshot {
  fromCharacterId: string;
  fromName: string;
  toCharacterId: string;
  toName: string;
  trust: number;
  love: number;
  attraction: number;
  state: string;
}

export interface MemorySnapshot {
  characterId: string;
  name: string;
  activeCount: number;
  archivedCount: number;
  topSummary: string | null;
}

export interface PlayerActionSnapshot {
  id: string;
  rawInput: string;
  targetCharacterId: string;
  status: string;
  outcome?: string;
}

export interface MockDialogueSnapshot {
  speakerName: string;
  listenerName: string;
  line: string;
  nonVerbal?: string;
  providerId: string;
  usedFallback: boolean;
}

export interface UISnapshot {
  worldVersion: number;
  timestamp: GameTimestamp;
  scenarioId: string | null;
  scenarioTitle: string | null;
  isPaused: boolean;
  entityCount: number;
  characterCount: number;
  eventCount: number;
  dramaScore: number;
  seed: string;
  characters: CharacterSnapshot[];
  relationships: RelationshipEdgeSnapshot[];
  memories: MemorySnapshot[];
  pendingPlayerActions: number;
  recentPlayerActions: PlayerActionSnapshot[];
  playerKnowledgeCount: number;
  socialEventCount: number;
  mockDialogue: MockDialogueSnapshot | null;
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
  scenarioTitle: null,
  isPaused: true,
  entityCount: 0,
  characterCount: 0,
  eventCount: 0,
  dramaScore: 0,
  seed: '',
  characters: [],
  relationships: [],
  memories: [],
  pendingPlayerActions: 0,
  recentPlayerActions: [],
  playerKnowledgeCount: 0,
  socialEventCount: 0,
  mockDialogue: null,
};
