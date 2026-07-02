import { describe, expect, it } from 'vitest';
import { EventBus, EventFactory } from '@/core/events';
import { MemoryEncodingSystem } from '@/core/simulation/systems/MemoryEncodingSystem';
import { loadScenarioPack, sunsetCafePack } from '@/game/scenarios';

describe('MemoryEncodingSystem', () => {
  it('forms memory when a salient insult is uttered', () => {
    const { world, characterEntityMap } = loadScenarioPack(sunsetCafePack, 'memory-seed');
    const eventBus = new EventBus();
    const eventFactory = new EventFactory(world.events);
    const system = new MemoryEncodingSystem();
    system.bind(world, eventBus, eventFactory);

    const emmaId = characterEntityMap.emma;
    const jakeId = characterEntityMap.jake;

    const event = eventFactory.create({
      type: 'conversation.utterance',
      timestamp: { day: 1, phase: 'morning', tick: 1 },
      actors: ['emma'],
      locationId: 'cafe_main',
      payload: {
        speakerEntityId: emmaId,
        listenerEntityId: jakeId,
        tags: ['insult'],
      },
    });

    eventBus.emit(event);

    const jakeMemory = world.components.memory.get(jakeId);
    expect(jakeMemory?.records.length).toBeGreaterThanOrEqual(1);
    expect(jakeMemory?.records[0].summary).toContain('Emma');
    expect(world.events.getAll().filter((e) => e.type === 'memory.formed').length).toBeGreaterThanOrEqual(1);
  });

  it('does not form memory for non-salient small talk tags', () => {
    const { world, characterEntityMap } = loadScenarioPack(sunsetCafePack, 'noise-seed');
    const eventBus = new EventBus();
    const eventFactory = new EventFactory(world.events);
    const system = new MemoryEncodingSystem();
    system.bind(world, eventBus, eventFactory);

    const emmaId = characterEntityMap.emma;
    const jakeId = characterEntityMap.jake;

    const event = eventFactory.create({
      type: 'conversation.utterance',
      timestamp: { day: 1, phase: 'morning', tick: 1 },
      actors: ['emma'],
      payload: {
        speakerEntityId: emmaId,
        listenerEntityId: jakeId,
        tags: ['greeting'],
      },
    });

    eventBus.emit(event);

    const jakeMemory = world.components.memory.get(jakeId);
    expect(jakeMemory?.records.length ?? 0).toBe(0);
  });
});
