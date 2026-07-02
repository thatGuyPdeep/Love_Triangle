import type { EventLog } from './EventLog';
import type { CreateSimEventInput, SimEvent } from './eventTypes';
import { defaultDramaWeight } from './eventTypes';

export class EventFactory {
  constructor(private readonly eventLog: EventLog) {}

  create(input: CreateSimEventInput): SimEvent {
    return {
      id: this.eventLog.createEventId(),
      type: input.type,
      timestamp: input.timestamp,
      actors: input.actors ?? [],
      witnesses: input.witnesses ?? [],
      locationId: input.locationId ?? '',
      payload: input.payload ?? {},
      causalParentId: input.causalParentId,
      visibility: input.visibility ?? 'public',
      dramaWeight: input.dramaWeight ?? defaultDramaWeight(input.type),
    };
  }
}
