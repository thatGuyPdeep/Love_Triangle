import type { EntityId, EntityType } from '@/core/ecs';
import {
  ComponentRegistry,
  EntityRegistry,
  type EmotionComponent,
  type GoalComponent,
  type IdentityComponent,
  type MemoryComponent,
  type BehaviorComponent,
  type PersonalityComponent,
  type SecretComponent,
  type TransformComponent,
} from '@/core/ecs';
import { EventLog, type SimEvent } from '@/core/events';
import type { ConversationSession, RumourState } from '@/characters/autonomy';
import type { LocationDefinition, PressureConfig } from '@/game/scenarios';
import type {
  PlayerActionRecord,
  PlayerKnowledgeEntry,
  QueuedPlayerAction,
} from '@/game/player';
import { WORLD_SCHEMA_VERSION, DRAMA_DECAY_PER_TICK } from './constants';
import {
  createDefaultClock,
  createEmptyWorldState,
  type GameClockState,
  type WorldState,
} from './types';

export interface CreateEntityInput {
  type: EntityType;
  identity?: IdentityComponent;
  transform?: TransformComponent;
  personality?: PersonalityComponent;
  emotion?: EmotionComponent;
  goal?: GoalComponent;
  secret?: SecretComponent;
  memory?: MemoryComponent;
  behavior?: BehaviorComponent;
}

export interface WorldOptions {
  seed?: string;
  scenarioId?: string | null;
}

export class World {
  readonly entities: EntityRegistry;
  readonly components: ComponentRegistry;
  readonly events: EventLog;

  private meta: Omit<
    WorldState,
    'entities' | 'components' | 'eventLog' | 'nextEventNumber'
  >;

  private constructor(
    entities: EntityRegistry,
    components: ComponentRegistry,
    events: EventLog,
    meta: Omit<WorldState, 'entities' | 'components' | 'eventLog' | 'nextEventNumber'>,
  ) {
    this.entities = entities;
    this.components = components;
    this.events = events;
    this.meta = meta;
  }

  static createEmpty(options: WorldOptions = {}): World {
    const seed = options.seed ?? crypto.randomUUID();
    const base = createEmptyWorldState(seed, options.scenarioId ?? null);
    return World.fromState({
      ...base,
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
    });
  }

  static fromState(state: WorldState): World {
    if (state.schemaVersion !== WORLD_SCHEMA_VERSION) {
      throw new Error(`Unsupported world schema: ${state.schemaVersion}`);
    }

    const entities = new EntityRegistry();
    const components = new ComponentRegistry();
    const events = new EventLog();

    entities.deserialize(state.entities);
    components.deserialize(state.components);
    events.deserialize(state.eventLog, state.nextEventNumber);

    const {
      entities: _entities,
      components: _components,
      eventLog: _eventLog,
      nextEventNumber: _nextEventNumber,
      ...meta
    } = state;
    void _entities;
    void _components;
    void _eventLog;
    void _nextEventNumber;

    return new World(entities, components, events, meta);
  }

  get version(): number {
    return this.meta.version;
  }

  get seed(): string {
    return this.meta.seed;
  }

  get scenarioId(): string | null {
    return this.meta.scenarioId;
  }

  get clock(): GameClockState {
    return this.meta.clock;
  }

  get dramaScore(): number {
    return this.meta.dramaScore;
  }

  getMutableClock(): GameClockState {
    return { ...this.meta.clock };
  }

  replaceClock(clock: GameClockState): void {
    this.meta.clock = { ...clock };
  }

  setPaused(paused: boolean): void {
    this.meta.clock.paused = paused;
  }

  setSpeed(speed: GameClockState['speed']): void {
    this.meta.clock.speed = speed;
  }

  recordEvent(event: SimEvent): void {
    this.events.append(event);
    this.meta.dramaScore = this.meta.dramaScore * DRAMA_DECAY_PER_TICK + event.dramaWeight;
  }

  eventCount(): number {
    return this.events.count();
  }

  getPlayerKnowledge(): readonly PlayerKnowledgeEntry[] {
    return this.meta.playerKnowledge;
  }

  getPlayerActionHistory(): readonly PlayerActionRecord[] {
    return this.meta.playerActionHistory;
  }

  getPlayerActionQueue(): readonly QueuedPlayerAction[] {
    return this.meta.playerActionQueue;
  }

  createPlayerActionId(): string {
    const id = `player_action_${String(this.meta.nextPlayerActionNumber)}`;
    this.meta.nextPlayerActionNumber += 1;
    return id;
  }

  enqueuePlayerAction(action: QueuedPlayerAction): void {
    this.meta.playerActionQueue = [...this.meta.playerActionQueue, action];
    this.bumpVersion();
  }

  updateQueuedPlayerAction(
    actionId: string,
    patch: Partial<Pick<QueuedPlayerAction, 'status'>>,
  ): void {
    this.meta.playerActionQueue = this.meta.playerActionQueue.map((action) =>
      action.id === actionId ? { ...action, ...patch } : action,
    );
  }

  addPlayerKnowledge(entry: PlayerKnowledgeEntry): void {
    this.meta.playerKnowledge = [...this.meta.playerKnowledge, entry];
  }

  addPlayerActionRecord(record: PlayerActionRecord): void {
    this.meta.playerActionHistory = [...this.meta.playerActionHistory, record];
  }

  setScenarioConfig(locations: LocationDefinition[], pressure: PressureConfig): void {
    this.meta.scenarioLocations = locations;
    this.meta.scenarioPressure = pressure;
  }

  getScenarioLocations(): readonly LocationDefinition[] {
    return this.meta.scenarioLocations;
  }

  getScenarioPressure(): PressureConfig | null {
    return this.meta.scenarioPressure;
  }

  getActiveConversations(): readonly ConversationSession[] {
    return this.meta.activeConversations;
  }

  setActiveConversations(sessions: ConversationSession[]): void {
    this.meta.activeConversations = sessions;
  }

  addActiveConversation(session: ConversationSession): void {
    this.meta.activeConversations = [...this.meta.activeConversations, session];
  }

  removeActiveConversation(sessionId: string): void {
    this.meta.activeConversations = this.meta.activeConversations.filter(
      (session) => session.id !== sessionId,
    );
  }

  createConversationId(): string {
    const id = `conv_${String(this.meta.activeConversations.length + 1)}`;
    return id;
  }

  getRumours(): readonly RumourState[] {
    return this.meta.rumourRegistry;
  }

  addRumour(rumour: RumourState): void {
    this.meta.rumourRegistry = [...this.meta.rumourRegistry, rumour];
  }

  createRumourId(): string {
    return `rumour_${String(this.meta.rumourRegistry.length + 1)}`;
  }

  isRumourEnabled(): boolean {
    const pressure = this.meta.scenarioPressure;
    if (!pressure) {
      return false;
    }
    return this.meta.clock.day >= pressure.rumourEnabledDay;
  }

  createEntity(input: CreateEntityInput): EntityId {
    const id = this.entities.create(input.type);

    if (input.identity) {
      this.components.identity.set(id, input.identity);
    }
    if (input.transform) {
      this.components.transform.set(id, input.transform);
    }
    if (input.personality) {
      this.components.personality.set(id, input.personality);
    }
    if (input.emotion) {
      this.components.emotion.set(id, input.emotion);
    }
    if (input.goal) {
      this.components.goal.set(id, input.goal);
    }
    if (input.secret) {
      this.components.secret.set(id, input.secret);
    }
    if (input.memory) {
      this.components.memory.set(id, input.memory);
    }
    if (input.behavior) {
      this.components.behavior.set(id, input.behavior);
    }

    this.bumpVersion();
    return id;
  }

  destroyEntity(id: EntityId): void {
    this.entities.destroy(id);
    this.components.removeAllForEntity(id);
    this.bumpVersion();
  }

  entityCount(): number {
    return this.entities.count();
  }

  bumpVersion(): void {
    this.meta.version += 1;
  }

  serialize(): WorldState {
    return {
      ...this.meta,
      schemaVersion: WORLD_SCHEMA_VERSION,
      entities: this.entities.serialize(),
      components: this.components.serialize(),
      eventLog: this.events.serialize(),
      nextEventNumber: this.events.getNextEventNumber(),
    };
  }
}

export { createDefaultClock, createEmptyWorldState };
