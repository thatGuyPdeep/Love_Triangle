import { describe, expect, it } from 'vitest';
import { EventBus, EventFactory } from '@/core/events';
import { RelationshipUpdateSystem } from '@/core/simulation/systems/RelationshipUpdateSystem';
import { applyInteractionImpact } from '@/core/simulation/relationship/applyRelationshipImpact';
import { loadScenarioPack, sunsetCafePack } from '@/game/scenarios';

describe('RelationshipUpdateSystem', () => {
  it('loads emma to jake romantic edge from scenario', () => {
    const { world, characterEntityMap } = loadScenarioPack(sunsetCafePack, 'rel-seed');
    const emmaId = characterEntityMap.emma;
    const jakeId = characterEntityMap.jake;

    const bundle = world.components.relationship.get(emmaId);
    const edge = bundle?.outgoing[jakeId];

    expect(edge?.metrics.love).toBe(75);
    expect(edge?.metrics.trust).toBe(70);
    expect(edge?.bondType).toBe('romantic');
  });

  it('emits relationship.changed on interaction impact', () => {
    const { world, characterEntityMap } = loadScenarioPack(sunsetCafePack, 'impact-seed');
    const eventBus = new EventBus();
    const eventFactory = new EventFactory(world.events);
    const emmaId = characterEntityMap.emma;
    const jakeId = characterEntityMap.jake;

    const events: string[] = [];
    eventBus.subscribe('relationship.changed', () => {
      events.push('changed');
    });

    applyInteractionImpact(world, eventFactory, eventBus, {
      fromEntityId: emmaId,
      toEntityId: jakeId,
      toCharacterId: 'jake',
      impactType: 'insult',
      tick: 1,
    });

    expect(events).toHaveLength(1);
    expect(world.eventCount()).toBeGreaterThanOrEqual(1);

    const edge = world.components.relationship.get(emmaId)?.outgoing[jakeId];
    expect(edge?.metrics.trust).toBeLessThan(70);
  });

  it('increases familiarity for co-located characters on tick', () => {
    const { world, characterEntityMap } = loadScenarioPack(sunsetCafePack, 'familiarity-seed');
    const eventBus = new EventBus();
    const eventFactory = new EventFactory(world.events);
    const system = new RelationshipUpdateSystem();
    system.bind(world, eventBus, eventFactory);

    const emmaId = characterEntityMap.emma;
    const jakeId = characterEntityMap.jake;
    const before = world.components.relationship.get(emmaId)?.outgoing[jakeId]?.metrics.familiarity;

    world.setPaused(false);
    system.execute({
      world,
      eventBus,
      eventFactory,
      timestamp: { day: 1, phase: 'morning', tick: 1 },
      phase: 'post',
    });

    const after = world.components.relationship.get(emmaId)?.outgoing[jakeId]?.metrics.familiarity;
    expect(after).toBeGreaterThan(before ?? 0);
  });
});
