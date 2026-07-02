import { describe, expect, it } from 'vitest';
import {
  applyDailyDecay,
  createMemoryComponent,
  encodeMemoryRecord,
  getActiveMemories,
  memoryRecallService,
  MEMORY_CONSTANTS,
} from '@/characters/memory';
import { createPersonalityComponent } from '@/core/ecs';
import { emma } from '@/game/scenarios/packs/sunset-cafe/characters/emma';

describe('memory storage and recall', () => {
  const personality = createPersonalityComponent(emma.personality);

  it('archives memories after daily decay below threshold', () => {
    let component = createMemoryComponent();
    const encoded = encodeMemoryRecord(
      component,
      {
        characterId: 'emma',
        entityId: 'ent_emma',
        emotionalIntensity: 0.4,
        relationshipDelta: 0.2,
        secretSeverity: 0,
        valence: -0.3,
        emotionalTag: 'anger',
        participants: ['jake'],
        source: 'experienced',
        summaryHint: 'Jake',
      },
      personality,
      { day: 1, phase: 'morning', tick: 1 },
      'Jake',
    );

    expect(encoded).not.toBeNull();
    if (!encoded) {
      throw new Error('expected encoded memory');
    }

    component = encoded.component;
    component.records[0].importance = 0.055;

    for (let day = 0; day < 10; day += 1) {
      component = applyDailyDecay(component, personality);
    }

    const active = getActiveMemories(component);
    expect(active.length).toBe(0);
    expect(component.records[0].archived).toBe(true);
  });

  it('recall returns top-K active memories and skips archived', () => {
    let component = createMemoryComponent();

    const first = encodeMemoryRecord(
      component,
      {
        characterId: 'emma',
        entityId: 'ent_emma',
        emotionalIntensity: 0.7,
        relationshipDelta: 0.4,
        secretSeverity: 0,
        valence: -0.6,
        emotionalTag: 'anger',
        participants: ['jake'],
        source: 'experienced',
        summaryHint: 'Jake',
      },
      personality,
      { day: 1, phase: 'morning', tick: 1 },
      'Jake',
    );

    if (!first) {
      throw new Error('expected first memory');
    }

    component = first.component;

    const second = encodeMemoryRecord(
      component,
      {
        characterId: 'emma',
        entityId: 'ent_emma',
        emotionalIntensity: 0.9,
        relationshipDelta: 0.8,
        secretSeverity: 0.5,
        valence: -0.8,
        emotionalTag: 'fear',
        participants: ['liam'],
        source: 'experienced',
        summaryHint: 'Liam',
      },
      personality,
      { day: 1, phase: 'evening', tick: 40 },
      'Liam',
    );

    if (!second) {
      throw new Error('expected second memory');
    }

    component = second.component;
    component.records[0].archived = true;

    const recalled = memoryRecallService.recall(
      component,
      {
        characterId: 'emma',
        maxItems: MEMORY_CONSTANTS.DEFAULT_RECALL_MAX,
        minConfidence: MEMORY_CONSTANTS.DEFAULT_MIN_CONFIDENCE,
      },
      { day: 2, phase: 'morning', tick: 50 },
    );

    expect(recalled).toHaveLength(1);
    expect(recalled[0].memory.participants).toContain('liam');
  });
});
