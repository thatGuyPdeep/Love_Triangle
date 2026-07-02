import { describe, expect, it } from 'vitest';
import { createSimulation } from '@/core/engine/simulationSession';
import { computeWorldHash, roundTripWorldState } from '@/core/world';

describe('SimulationEngine golden run', () => {
  it('runs 100 ticks with deterministic world hash', async () => {
    const run = () => {
      const engine = createSimulation('golden-seed');
      engine.world.setPaused(false);
      engine.runTicks(100);
      return engine.world.serialize();
    };

    const stateA = run();
    const stateB = run();

    const hashA = await computeWorldHash(stateA);
    const hashB = await computeWorldHash(stateB);

    expect(hashA).toBe(hashB);
    expect(stateA.clock.tick).toBe(100);
    expect(stateA.eventLog.length).toBeGreaterThanOrEqual(100);
  });

  it('round-trips world state after ticking', async () => {
    const engine = createSimulation('round-trip-ticks');
    engine.world.setPaused(false);
    engine.runTicks(25);

    const restored = roundTripWorldState(engine.world.serialize());
    expect(await computeWorldHash(restored)).toBe(await computeWorldHash(engine.world.serialize()));
  });

  it('does not tick while paused unless stepped', () => {
    const engine = createSimulation('paused-seed');
    expect(engine.world.clock.paused).toBe(true);

    const result = engine.tick();
    expect(result.ran).toBe(false);
    expect(engine.world.clock.tick).toBe(0);

    engine.step();
    expect(engine.world.clock.tick).toBe(1);
  });
});
