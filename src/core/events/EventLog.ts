import type { SimEvent } from './eventTypes';

export class EventLog {
  private events: SimEvent[] = [];
  private nextEventNumber = 1;

  append(event: SimEvent): void {
    this.events.push(event);
  }

  getAll(): readonly SimEvent[] {
    return this.events;
  }

  count(): number {
    return this.events.length;
  }

  createEventId(): string {
    const id = `event_${String(this.nextEventNumber)}`;
    this.nextEventNumber += 1;
    return id;
  }

  serialize(): SimEvent[] {
    return [...this.events];
  }

  deserialize(events: SimEvent[], nextEventNumber: number): void {
    this.events = [...events];
    this.nextEventNumber = nextEventNumber;
  }

  getNextEventNumber(): number {
    return this.nextEventNumber;
  }
}
