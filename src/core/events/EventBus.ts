import type { SimEvent, SimEventType } from './eventTypes';
import { isMajorSimEvent } from './eventTypes';

export type EventHandler = (event: SimEvent) => void;
export type Unsubscribe = () => void;

export class EventBus {
  private readonly handlers = new Map<SimEventType | '*', Set<EventHandler>>();
  private readonly majorHandlers = new Set<EventHandler>();

  emit(event: SimEvent): void {
    this.handlers.get(event.type)?.forEach((handler) => {
      handler(event);
    });
    this.handlers.get('*')?.forEach((handler) => {
      handler(event);
    });

    if (isMajorSimEvent(event)) {
      this.majorHandlers.forEach((handler) => {
        handler(event);
      });
    }
  }

  subscribe(type: SimEventType | '*', handler: EventHandler): Unsubscribe {
    if (!this.handlers.has(type)) {
      this.handlers.set(type, new Set());
    }
    this.handlers.get(type)?.add(handler);

    return () => {
      this.handlers.get(type)?.delete(handler);
    };
  }

  subscribeMajor(handler: EventHandler): Unsubscribe {
    this.majorHandlers.add(handler);
    return () => {
      this.majorHandlers.delete(handler);
    };
  }

  clear(): void {
    this.handlers.clear();
    this.majorHandlers.clear();
  }
}
