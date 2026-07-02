import type { Phase } from '@/types';
import type { SerializedComponentRegistry, SerializedEntityRegistry } from '@/core/ecs';
import type { SimEvent } from '@/core/events';
import type { ConversationSession, RumourState } from '@/characters/autonomy';
import type { LocationDefinition, PressureConfig } from '@/game/scenarios';
import type {
  PlayerActionRecord,
  PlayerKnowledgeEntry,
  QueuedPlayerAction,
} from '@/game/player';
import { WORLD_SCHEMA_VERSION, type WorldSpeed } from './constants';

export interface GameClockState {
  day: number;
  phase: Phase;
  tick: number;
  minuteOfDay: number;
  paused: boolean;
  speed: WorldSpeed;
}

export interface WorldState {
  version: number;
  schemaVersion: string;
  seed: string;
  scenarioId: string | null;
  clock: GameClockState;
  entities: SerializedEntityRegistry;
  components: SerializedComponentRegistry;
  eventLog: SimEvent[];
  nextEventNumber: number;
  playerKnowledge: PlayerKnowledgeEntry[];
  playerActionHistory: PlayerActionRecord[];
  playerActionQueue: QueuedPlayerAction[];
  nextPlayerActionNumber: number;
  activeConversations: ConversationSession[];
  scenarioLocations: LocationDefinition[];
  scenarioPressure: PressureConfig | null;
  rumourRegistry: RumourState[];
  dramaScore: number;
  flags: Record<string, boolean>;
}

export interface SaveGame {
  id: string;
  createdAt: string;
  updatedAt: string;
  worldState: WorldState;
}

export function createDefaultClock(): GameClockState {
  return {
    day: 1,
    phase: 'morning',
    tick: 0,
    minuteOfDay: 360,
    paused: true,
    speed: 1,
  };
}

export function createEmptyWorldState(seed: string, scenarioId: string | null = null): WorldState {
  return {
    version: 0,
    schemaVersion: WORLD_SCHEMA_VERSION,
    seed,
    scenarioId,
    clock: createDefaultClock(),
    entities: { nextEntityNumber: 1, entities: [] },
    components: {
      identity: [],
      transform: [],
      personality: [],
      emotion: [],
      goal: [],
      secret: [],
      relationship: [],
      memory: [],
      behavior: [],
    },
    eventLog: [],
    nextEventNumber: 1,
    playerKnowledge: [],
    playerActionHistory: [],
    playerActionQueue: [],
    nextPlayerActionNumber: 1,
    activeConversations: [],
    scenarioLocations: [],
    scenarioPressure: null,
    rumourRegistry: [],
    dramaScore: 0,
    flags: {},
  };
}
