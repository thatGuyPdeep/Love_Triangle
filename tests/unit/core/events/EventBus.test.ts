import { describe, expect, it, vi } from 'vitest';
import { EventBus, EventFactory, EventLog } from '@/core/events';

describe('EventBus', () => {
  it('delivers events to typed subscribers', () => {
    const log = new EventLog();
    const bus = new EventBus();
    const factory = new EventFactory(log);
    const handler = vi.fn();

    bus.subscribe('phase.changed', handler);

    const event = factory.create({
      type: 'phase.changed',
      timestamp: { day: 1, phase: 'afternoon', tick: 1 },
      payload: { from: 'morning', to: 'afternoon' },
    });

    bus.emit(event);
    expect(handler).toHaveBeenCalledWith(event);
  });

  it('notifies major event subscribers', () => {
    const log = new EventLog();
    const bus = new EventBus();
    const factory = new EventFactory(log);
    const majorHandler = vi.fn();

    bus.subscribeMajor(majorHandler);

    const major = factory.create({
      type: 'secret.revealed',
      timestamp: { day: 1, phase: 'evening', tick: 5 },
      payload: { secretId: 'debt' },
    });
    const minor = factory.create({
      type: 'simulation.tick',
      timestamp: { day: 1, phase: 'morning', tick: 6 },
      payload: { tick: 6 },
    });

    bus.emit(major);
    bus.emit(minor);

    expect(majorHandler).toHaveBeenCalledTimes(1);
    expect(majorHandler).toHaveBeenCalledWith(major);
  });
});
