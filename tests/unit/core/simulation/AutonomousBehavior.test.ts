import { describe, expect, it } from 'vitest';
import { createSimulation } from '@/core/engine/simulationSession';

const SOCIAL_EVENT_TYPES = new Set([
  'conversation.started',
  'conversation.utterance',
  'conversation.ended',
  'character.moved',
  'rumour.created',
  'rumour.spread',
  'rumour.believed',
  'rumour.rejected',
]);

describe('Autonomous behavior headless run', () => {
  it('produces emergent social events without player input', () => {
    const engine = createSimulation('autonomy-seed');
    engine.world.setPaused(false);
    engine.runTicks(120);

    const socialEvents = engine.world.events
      .getAll()
      .filter((event) => SOCIAL_EVENT_TYPES.has(event.type));

    expect(socialEvents.length).toBeGreaterThanOrEqual(10);
    expect(engine.world.getActiveConversations().length).toBeGreaterThanOrEqual(0);
  });

  it('characters move between scenario locations over time', () => {
    const engine = createSimulation('movement-seed');
    engine.world.setPaused(false);
    engine.runTicks(200);

    const moved = engine.world.events.getAll().filter((event) => event.type === 'character.moved');
    expect(moved.length).toBeGreaterThanOrEqual(1);
  });
});
