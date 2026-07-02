import { describe, expect, it } from 'vitest';
import { computeInfluenceScore, outcomeFromScore } from '@/game/player';
import { createDefaultEmotion, createGoalComponent, createPersonalityComponent } from '@/core/ecs';
import { jake } from '@/game/scenarios/packs/sunset-cafe/characters/jake';

describe('influence formula', () => {
  const personality = createPersonalityComponent(jake.personality);
  const emotion = createDefaultEmotion(jake.emotion);
  const goal = createGoalComponent({
    longTerm: jake.goals.longTerm,
    shortTerm: jake.goals.shortTerm ?? [],
  });

  it('maps scores to accepted, partial, and rejected outcomes', () => {
    expect(outcomeFromScore(0.8)).toBe('accepted');
    expect(outcomeFromScore(0.5)).toBe('partial');
    expect(outcomeFromScore(0.2)).toBe('rejected');
  });

  it('produces a bounded influence score for inform intents', () => {
    const score = computeInfluenceScore(
      {
        type: 'inform',
        targetCharacterIds: ['jake'],
        subject: 'Emma seems distant',
        subjectCharacterId: 'emma',
        rawInput: 'Tell Jake that Emma seems distant',
        parseConfidence: 0.9,
        claimedTruth: true,
      },
      personality,
      emotion,
      goal,
    );

    expect(score).toBeGreaterThan(0);
    expect(score).toBeLessThanOrEqual(1);
  });
});
