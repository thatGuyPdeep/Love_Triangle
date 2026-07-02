import type { World } from '@/core/world';
import type { EventBus, EventFactory } from '@/core/events';
import type { GameTimestamp } from '@/core/events';

export type SystemPhase = 'pre' | 'sim' | 'post';

export interface System {
  readonly id: string;
  readonly priority: number;
  readonly phase: SystemPhase;
  execute(context: SystemContext): void;
}

export interface SystemContext {
  readonly world: World;
  readonly eventBus: EventBus;
  readonly eventFactory: EventFactory;
  readonly timestamp: GameTimestamp;
  readonly phase: SystemPhase;
}
