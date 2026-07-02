import {
  createPlayerActionRecord,
  createPlayerKnowledgeEntry,
  type QueuedPlayerAction,
} from '@/game/player';
import type { EventBus, EventFactory } from '@/core/events';
import type { System, SystemContext } from '@/core/simulation/types';
import { resolvePlayerAction } from '@/core/simulation/player/resolvePlayerAction';

export class PlayerActionQueueSystem implements System {
  readonly id = 'player_action_queue';
  readonly priority = 60;
  readonly phase = 'sim';

  execute(context: SystemContext): void {
    const pending = context.world
      .getPlayerActionQueue()
      .filter((action) => action.status === 'pending');

    if (pending.length === 0) {
      return;
    }

    const processedTargets = new Set<string>();

    for (const action of pending) {
      const targetId = action.intent.targetCharacterIds[0];
      if (!targetId || processedTargets.has(targetId)) {
        continue;
      }

      processedTargets.add(targetId);
      this.processAction(context, action);
    }
  }

  private processAction(context: SystemContext, action: QueuedPlayerAction): void {
    const { world, eventBus, eventFactory } = context;
    const targetId = action.intent.targetCharacterIds[0];

    if (!targetId) {
      this.failAction(world, eventBus, eventFactory, action, 'Missing target character.');
      return;
    }

    world.updateQueuedPlayerAction(action.id, { status: 'processing' });

    const result = resolvePlayerAction(world, eventFactory, eventBus, action.intent, targetId);

    const timestamp = {
      day: world.clock.day,
      phase: world.clock.phase,
      tick: world.clock.tick,
    };

    world.addPlayerActionRecord({
      ...createPlayerActionRecord(action.id, action.intent, action.queuedAtTick),
      status: 'resolved',
      resolvedAtTick: world.clock.tick,
      outcome: result.outcome,
    });

    world.updateQueuedPlayerAction(action.id, { status: 'resolved' });

    if (result.knowledgeEventId && action.intent.subject) {
      world.addPlayerKnowledge(
        createPlayerKnowledgeEntry(
          `player_action_${action.id}`,
          `You told ${targetId}: ${action.intent.subject}`,
          timestamp,
          'message',
          action.intent.claimedTruth ?? true,
          result.knowledgeEventId,
        ),
      );
    }

    world.bumpVersion();
  }

  private failAction(
    world: SystemContext['world'],
    eventBus: EventBus,
    eventFactory: EventFactory,
    action: QueuedPlayerAction,
    reason: string,
  ): void {
    const event = eventFactory.create({
      type: 'player.action_rejected',
      timestamp: {
        day: world.clock.day,
        phase: world.clock.phase,
        tick: world.clock.tick,
      },
      actors: ['player'],
      payload: {
        intentType: action.intent.type,
        reason,
        rawInput: action.intent.rawInput,
      },
      dramaWeight: 0.1,
    });

    world.recordEvent(event);
    eventBus.emit(event);

    world.addPlayerActionRecord({
      ...createPlayerActionRecord(action.id, action.intent, action.queuedAtTick),
      status: 'failed',
      resolvedAtTick: world.clock.tick,
      rejectionReason: reason,
    });

    world.updateQueuedPlayerAction(action.id, { status: 'failed' });
    world.bumpVersion();
  }
}
