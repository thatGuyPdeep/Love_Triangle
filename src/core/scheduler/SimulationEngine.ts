import type { World } from '@/core/world';
import type { EventBus, EventFactory } from '@/core/events';
import type { SystemRegistry } from '@/core/simulation/SystemRegistry';
import type { SystemContext } from '@/core/simulation/types';
import { advanceClock, timestampFromClock, type MutableClock } from './GameClock';

export interface TickResult {
  ran: boolean;
  tick: number;
  eventsEmitted: number;
}

export class SimulationEngine {
  private stepOnce = false;

  constructor(
    public readonly world: World,
    public readonly eventBus: EventBus,
    public readonly eventFactory: EventFactory,
    private readonly systems: SystemRegistry,
  ) {}

  tick(): TickResult {
    const clock = this.world.getMutableClock();

    if (clock.paused && !this.stepOnce) {
      return { ran: false, tick: clock.tick, eventsEmitted: 0 };
    }

    this.stepOnce = false;
    const eventsBefore = this.world.eventCount();
    const timestamp = timestampFromClock(clock);

    this.runSystems('pre', timestamp);
    this.runSystems('sim', timestamp);
    this.runSystems('post', timestamp);

    this.emitSimulationEvent('simulation.tick', timestamp, { tick: clock.tick });

    const advance = advanceClock(clock);
    this.world.replaceClock({ ...clock });

    if (advance.phaseChanged) {
      this.emitSimulationEvent('phase.changed', timestampFromClock(clock), {
        from: advance.previousPhase,
        to: advance.nextPhase,
      });
    }

    if (advance.dayIncremented) {
      this.emitSimulationEvent('day.changed', timestampFromClock(clock), {
        day: clock.day,
      });
    }

    this.world.bumpVersion();

    return {
      ran: true,
      tick: clock.tick,
      eventsEmitted: this.world.eventCount() - eventsBefore,
    };
  }

  runTicks(count: number): TickResult[] {
    const results: TickResult[] = [];
    for (let i = 0; i < count; i += 1) {
      const result = this.tick();
      results.push(result);
      if (!result.ran) {
        break;
      }
    }
    return results;
  }

  pause(): void {
    this.world.setPaused(true);
    this.world.bumpVersion();
  }

  resume(): void {
    this.world.setPaused(false);
    this.world.bumpVersion();
  }

  step(): TickResult {
    this.stepOnce = true;
    return this.tick();
  }

  setSpeed(speed: MutableClock['speed']): void {
    this.world.setSpeed(speed);
    this.world.bumpVersion();
  }

  private runSystems(phase: SystemContext['phase'], timestamp: SystemContext['timestamp']): void {
    const context: SystemContext = {
      world: this.world,
      eventBus: this.eventBus,
      eventFactory: this.eventFactory,
      timestamp,
      phase,
    };

    for (const system of this.systems.getByPhase(phase)) {
      system.execute(context);
    }
  }

  private emitSimulationEvent(
    type: 'simulation.tick' | 'phase.changed' | 'day.changed',
    timestamp: SystemContext['timestamp'],
    payload: Record<string, unknown>,
  ): void {
    const event = this.eventFactory.create({
      type,
      timestamp,
      payload,
      visibility: 'public',
    });
    this.world.recordEvent(event);
    this.eventBus.emit(event);
  }
}
