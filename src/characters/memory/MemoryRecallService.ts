import type { EmotionComponent } from '@/core/ecs';
import type { GameTimestamp } from '@/types';
import { getActiveMemories } from './memoryStorage';
import { rankMemories } from './recallRanking';
import type { MemoryComponent, MemoryRecallItem, RecallContext } from './types';

export class MemoryRecallService {
  recall(
    component: MemoryComponent,
    ctx: RecallContext,
    now: GameTimestamp,
    emotion?: EmotionComponent,
  ): MemoryRecallItem[] {
    const maxItems = ctx.maxItems;
    const minConfidence = ctx.minConfidence;

    let candidates = getActiveMemories(component).filter(
      (record) => record.confidence >= minConfidence,
    );

    if (ctx.participantId) {
      const participantId = ctx.participantId;
      candidates = candidates.filter((record) =>
        record.participants.includes(participantId),
      );
    }

    return rankMemories(candidates, ctx, now, emotion).slice(0, maxItems);
  }
}

export const memoryRecallService = new MemoryRecallService();
