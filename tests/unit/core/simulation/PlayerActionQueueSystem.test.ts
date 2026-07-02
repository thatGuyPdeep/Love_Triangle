import { describe, expect, it } from 'vitest';
import { EventBus, EventFactory } from '@/core/events';
import { SystemRegistry } from '@/core/simulation';
import { PlayerActionQueueSystem } from '@/core/simulation/systems/PlayerActionQueueSystem';
import { SimulationEngine } from '@/core/scheduler';
import { loadScenarioPack, sunsetCafePack } from '@/game/scenarios';

function createEngineWithPlayerSystem() {
  const { world } = loadScenarioPack(sunsetCafePack, 'player-queue-seed');
  const eventBus = new EventBus();
  const eventFactory = new EventFactory(world.events);
  const systems = new SystemRegistry();
  systems.register(new PlayerActionQueueSystem());
  return new SimulationEngine(world, eventBus, eventFactory, systems);
}

describe('PlayerActionQueueSystem', () => {
  it('creates player.action and knowledge.gained chain on tick', () => {
    const engine = createEngineWithPlayerSystem();
    const { world } = engine;

    world.enqueuePlayerAction({
      id: world.createPlayerActionId(),
      intent: {
        type: 'inform',
        targetCharacterIds: ['jake'],
        subject: 'Emma seems distant lately',
        subjectCharacterId: 'emma',
        rawInput: 'Tell Jake that Emma seems distant lately',
        parseConfidence: 0.9,
        claimedTruth: true,
      },
      queuedAtTick: world.clock.tick,
      status: 'pending',
    });

    engine.step();

    const events = world.events.getAll();
    const playerAction = events.find((event) => event.type === 'player.action');
    const knowledgeGained = events.find((event) => event.type === 'knowledge.gained');

    expect(playerAction).toBeDefined();
    expect(knowledgeGained).toBeDefined();
    expect(knowledgeGained?.causalParentId).toBe(playerAction?.id);
    expect(knowledgeGained?.payload.characterId).toBe('jake');
    expect(world.getPlayerActionHistory().length).toBe(1);
  });
});
