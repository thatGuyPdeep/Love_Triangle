import { EventBus, EventFactory } from '@/core/events';
import { SystemRegistry } from '@/core/simulation';
import { ActionSelectionSystem } from '@/core/simulation/systems/ActionSelectionSystem';
import { AutonomousDialogueSystem } from '@/core/simulation/systems/AutonomousDialogueSystem';
import { ConversationInitSystem } from '@/core/simulation/systems/ConversationInitSystem';
import { GoalPlanningSystem } from '@/core/simulation/systems/GoalPlanningSystem';
import { MemoryConsolidationSystem } from '@/core/simulation/systems/MemoryConsolidationSystem';
import { MemoryDecaySystem } from '@/core/simulation/systems/MemoryDecaySystem';
import { MemoryEncodingSystem } from '@/core/simulation/systems/MemoryEncodingSystem';
import { MisrememberingSystem } from '@/core/simulation/systems/MisrememberingSystem';
import { MovementSystem } from '@/core/simulation/systems/MovementSystem';
import { PerceptionSystem } from '@/core/simulation/systems/PerceptionSystem';
import { PlayerActionQueueSystem } from '@/core/simulation/systems/PlayerActionQueueSystem';
import { RelationshipUpdateSystem } from '@/core/simulation/systems/RelationshipUpdateSystem';
import { RumourSpreadSystem } from '@/core/simulation/systems/RumourSpreadSystem';
import { SimulationEngine } from '@/core/scheduler';
import type { World } from '@/core/world';
import type { MockDialogueSnapshot } from '@/types';
import {
  parsePlayerIntent,
  validatePlayerIntent,
  type CharacterLookup,
  type PlayerIntent,
} from '@/game/player';
import { generateMockDialogueLine } from '@/ai/dialogue';
import { loadScenarioPack, sunsetCafePack } from '@/game/scenarios';

let activeEngine: SimulationEngine | null = null;
let activeScenarioTitle: string | null = null;
let lastMockDialogue: MockDialogueSnapshot | null = null;

export function createSimulation(seed = 'dev-seed'): SimulationEngine {
  const { world } = loadScenarioPack(sunsetCafePack, seed);
  activeScenarioTitle = sunsetCafePack.manifest.title;

  const eventBus = new EventBus();
  const eventFactory = new EventFactory(world.events);
  const systems = new SystemRegistry();

  systems.register(new GoalPlanningSystem());
  systems.register(new PlayerActionQueueSystem());
  systems.register(new ActionSelectionSystem());
  systems.register(new MovementSystem());
  systems.register(new ConversationInitSystem());
  systems.register(new AutonomousDialogueSystem());
  systems.register(new RumourSpreadSystem());

  const relationshipSystem = new RelationshipUpdateSystem();
  relationshipSystem.bind(world, eventBus, eventFactory);
  systems.register(relationshipSystem);

  const memoryEncoding = new MemoryEncodingSystem();
  memoryEncoding.bind(world, eventBus, eventFactory);
  systems.register(memoryEncoding);

  const memoryDecay = new MemoryDecaySystem();
  memoryDecay.bind(world, eventBus);
  systems.register(memoryDecay);

  const misremembering = new MisrememberingSystem();
  misremembering.bind(world, eventBus);
  systems.register(misremembering);

  const memoryConsolidation = new MemoryConsolidationSystem();
  memoryConsolidation.bind(world, eventBus);
  systems.register(memoryConsolidation);

  const perception = new PerceptionSystem();
  perception.bind(world, eventBus, eventFactory);
  systems.register(perception);

  return new SimulationEngine(world, eventBus, eventFactory, systems);
}

export function bootstrapSimulation(seed = 'dev-seed'): SimulationEngine {
  activeEngine = createSimulation(seed);
  return activeEngine;
}

export function getActiveSimulation(): SimulationEngine | null {
  return activeEngine;
}

export function getActiveWorld(): World | null {
  return activeEngine?.world ?? null;
}

export function getActiveScenarioTitle(): string | null {
  return activeScenarioTitle;
}

export function resetActiveSimulation(): void {
  activeEngine = null;
  activeScenarioTitle = null;
}

export function triggerDemoInsult(): boolean {
  const engine = getActiveSimulation();
  if (!engine) {
    return false;
  }

  const { world, eventBus, eventFactory } = engine;
  let emmaId: string | undefined;
  let jakeId: string | undefined;

  for (const [entityId, identity] of world.components.identity.query()) {
    if (identity.characterId === 'emma') {
      emmaId = entityId;
    }
    if (identity.characterId === 'jake') {
      jakeId = entityId;
    }
  }

  if (!emmaId || !jakeId) {
    return false;
  }

  const event = eventFactory.create({
    type: 'conversation.utterance',
    timestamp: {
      day: world.clock.day,
      phase: world.clock.phase,
      tick: world.clock.tick,
    },
    actors: ['emma'],
    locationId: world.components.transform.get(emmaId)?.roomId ?? 'cafe_main',
    payload: {
      speakerEntityId: emmaId,
      listenerEntityId: jakeId,
      tags: ['insult'],
      text: 'You never think about anyone but yourself.',
    },
    dramaWeight: 0.5,
  });

  world.recordEvent(event);
  eventBus.emit(event);
  world.bumpVersion();
  return true;
}

function getCharacterLookup(world: World): CharacterLookup[] {
  const characters: CharacterLookup[] = [];

  for (const [entityId, identity] of world.components.identity.query()) {
    if (world.entities.getType(entityId) !== 'character') {
      continue;
    }

    characters.push({ id: identity.characterId, name: identity.name });
  }

  return characters;
}

export interface QueuePlayerInputResult {
  ok: boolean;
  error?: string;
  intent?: PlayerIntent;
}

export function queuePlayerInput(rawInput: string): QueuePlayerInputResult {
  const engine = getActiveSimulation();
  if (!engine) {
    return { ok: false, error: 'Simulation not ready.' };
  }

  const { world } = engine;
  const intent = parsePlayerIntent(rawInput, getCharacterLookup(world));
  const validation = validatePlayerIntent(world, intent);

  if (!validation.valid) {
    return { ok: false, error: validation.reason ?? 'Invalid action.' };
  }

  const actionId = world.createPlayerActionId();
  world.enqueuePlayerAction({
    id: actionId,
    intent,
    queuedAtTick: world.clock.tick,
    status: 'pending',
  });

  return { ok: true, intent };
}

export function getLastMockDialogue(): MockDialogueSnapshot | null {
  return lastMockDialogue;
}

export async function runMockDialogueDemo(): Promise<MockDialogueSnapshot | null> {
  const engine = getActiveSimulation();
  if (!engine) {
    return null;
  }

  const result = await generateMockDialogueLine(
    engine.world,
    'emma',
    'jake',
    'where we stand romantically',
  );

  lastMockDialogue = {
    speakerName: result.speakerName,
    listenerName: result.listenerName,
    line: result.line,
    nonVerbal: result.nonVerbal,
    providerId: result.providerId,
    usedFallback: result.usedFallback,
  };

  engine.world.bumpVersion();
  return lastMockDialogue;
}
