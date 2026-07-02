import { describe, expect, it } from 'vitest';
import { loadScenarioPack, sunsetCafePack, validateScenarioPack } from '@/game/scenarios';
import { roundTripWorldState } from '@/core/world';

describe('ScenarioLoader', () => {
  it('validates sunset cafe pack', () => {
    expect(() => {
      validateScenarioPack(sunsetCafePack);
    }).not.toThrow();
  });

  it('loads full cast and locations', () => {
    const { world, characterEntityMap } = loadScenarioPack(sunsetCafePack, 'scenario-seed');

    expect(world.scenarioId).toBe('sunset-cafe');
    expect(world.entityCount()).toBe(7);
    expect(Object.keys(characterEntityMap)).toEqual(['emma', 'jake', 'liam', 'mia']);

    const emmaId = characterEntityMap.emma;
    expect(world.components.personality.get(emmaId)?.attachment).toBe('anxious');
    expect(world.components.goal.get(emmaId)?.longTerm).toHaveLength(1);
    expect(world.components.secret.get(emmaId)?.secrets).toHaveLength(1);
    expect(world.components.emotion.get(emmaId)?.moodLabel).toBe('Anxious');
    expect(world.components.memory.get(emmaId)?.records).toEqual([]);
  });

  it('round-trips scenario world through serialization', () => {
    const { world } = loadScenarioPack(sunsetCafePack, 'round-trip-scenario');
    const restored = roundTripWorldState(world.serialize());

    expect(restored.scenarioId).toBe('sunset-cafe');
    expect(restored.components.personality.length).toBe(4);
    expect(restored.components.secret.length).toBe(4);
    expect(restored.components.relationship.length).toBe(4);
    expect(restored.components.memory.length).toBe(4);
    expect(restored.components.behavior.length).toBe(4);
  });

  it('seeds asymmetric emma-jake relationship', () => {
    const { world, characterEntityMap } = loadScenarioPack(sunsetCafePack, 'rel-round-trip');
    const emmaLove = world.components.relationship.get(characterEntityMap.emma)?.outgoing[
      characterEntityMap.jake
    ]?.metrics.love;
    const jakeLove = world.components.relationship.get(characterEntityMap.jake)?.outgoing[
      characterEntityMap.emma
    ]?.metrics.love;

    expect(emmaLove).toBe(75);
    expect(jakeLove).toBe(60);
  });

  it('rejects characters spawning in unknown locations', () => {
    const badPack = {
      ...sunsetCafePack,
      relationshipSeeds: [],
      characters: [
        {
          ...sunsetCafePack.characters[0],
          spawn: { locationId: 'nowhere', position: { x: 0, y: 0, z: 0 } },
        },
      ],
    };

    expect(() => loadScenarioPack(badPack, 'bad-seed')).toThrow(/unknown location/i);
  });
});
