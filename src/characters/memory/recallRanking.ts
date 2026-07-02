import type { GameTimestamp } from '@/types';
import type { EmotionComponent } from '@/core/ecs';
import type { MemoryRecord, RecallContext } from './types';

export function rankMemories(
  memories: MemoryRecord[],
  ctx: RecallContext,
  now: GameTimestamp,
  emotion?: EmotionComponent,
): Array<{ memory: MemoryRecord; score: number }> {
  return memories
    .map((memory) => ({
      memory,
      score: scoreMemory(memory, ctx, now, emotion),
    }))
    .sort((a, b) => b.score - a.score);
}

function scoreMemory(
  memory: MemoryRecord,
  ctx: RecallContext,
  now: GameTimestamp,
  emotion?: EmotionComponent,
): number {
  return (
    topicRelevance(memory, ctx.topic) * 0.35 +
    memory.importance * 0.25 +
    recencyScore(memory.gameTime, now) * 0.2 +
    memory.confidence * 0.15 +
    emotionalMatch(memory, emotion) * 0.05
  );
}

function topicRelevance(memory: MemoryRecord, topic?: string): number {
  if (!topic) {
    return 0.5;
  }

  const normalized = topic.toLowerCase();
  if (memory.summary.toLowerCase().includes(normalized)) {
    return 1;
  }

  if (memory.participants.some((id) => id.toLowerCase().includes(normalized))) {
    return 0.8;
  }

  return 0.1;
}

function recencyScore(memoryTime: GameTimestamp, now: GameTimestamp): number {
  const dayDelta = Math.max(0, now.day - memoryTime.day);
  const tickDelta = Math.max(0, now.tick - memoryTime.tick);
  const totalTicks = dayDelta * 1440 + tickDelta;
  return Math.max(0, 1 - totalTicks / 2880);
}

function emotionalMatch(memory: MemoryRecord, emotion?: EmotionComponent): number {
  if (!emotion) {
    return 0.5;
  }

  const mood = emotion.moodLabel.toLowerCase();
  const tag = memory.emotionalTag.toLowerCase();

  if (mood.includes(tag) || tag.includes(mood)) {
    return 1;
  }

  if (memory.valence > 0 && emotion.valence > 0) {
    return 0.7;
  }

  if (memory.valence < 0 && emotion.valence < 0) {
    return 0.7;
  }

  return 0.3;
}
