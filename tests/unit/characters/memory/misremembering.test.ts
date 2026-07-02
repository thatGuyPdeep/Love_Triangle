import { describe, expect, it } from 'vitest';
import { applyMisremembering, createMemoryComponent, encodeMemoryRecord } from '@/characters/memory';
import { createPersonalityComponent } from '@/core/ecs';
import { emma } from '@/game/scenarios/packs/sunset-cafe/characters/emma';

describe('misremembering', () => {
  it('only distorts low-confidence high-valence memories', () => {
    const personality = createPersonalityComponent(emma.personality);
    let component = createMemoryComponent();

    const encoded = encodeMemoryRecord(
      component,
      {
        characterId: 'emma',
        entityId: 'ent_emma',
        emotionalIntensity: 0.85,
        relationshipDelta: 0.5,
        secretSeverity: 0,
        valence: -0.8,
        emotionalTag: 'anger',
        participants: ['jake'],
        source: 'experienced',
        summaryHint: 'Jake',
      },
      personality,
      { day: 1, phase: 'night', tick: 100 },
      'Jake',
    );

    if (!encoded) {
      throw new Error('expected memory');
    }

    component = encoded.component;
    component.records[0].confidence = 0.15;

    let foundDistortion = false;
    for (let i = 0; i < 100; i += 1) {
      const result = applyMisremembering(component, personality, `misremember-${String(i)}`);
      if (result.records[0].distortionFlags.length > 0) {
        foundDistortion = true;
        break;
      }
    }

    expect(foundDistortion).toBe(true);
  });

  it('leaves high-confidence memories unchanged', () => {
    const personality = createPersonalityComponent(emma.personality);
    let component = createMemoryComponent();

    const encoded = encodeMemoryRecord(
      component,
      {
        characterId: 'emma',
        entityId: 'ent_emma',
        emotionalIntensity: 0.85,
        relationshipDelta: 0.5,
        secretSeverity: 0,
        valence: -0.8,
        emotionalTag: 'anger',
        participants: ['jake'],
        source: 'experienced',
        summaryHint: 'Jake',
      },
      personality,
      { day: 1, phase: 'night', tick: 100 },
      'Jake',
    );

    if (!encoded) {
      throw new Error('expected memory');
    }

    component = encoded.component;
    const before = component.records[0];
    const after = applyMisremembering(component, personality, 'stable-seed').records[0];

    expect(after.confidence).toBe(before.confidence);
    expect(after.distortionFlags).toEqual([]);
  });
});
