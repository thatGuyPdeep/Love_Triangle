import { describe, expect, it } from 'vitest';
import { dialogueGenerator } from '@/ai/dialogue';
import { llmComplete } from '@/ai/edge';
import { CALL_SITES } from '@/ai/config';
import { loadScenarioPack, sunsetCafePack } from '@/game/scenarios';

describe('DialogueGenerator mock e2e', () => {
  it('generates validated mock dialogue for emma', async () => {
    const { world, characterEntityMap } = loadScenarioPack(sunsetCafePack, 'dialogue-e2e');

    const result = await dialogueGenerator.generateLine(
      world,
      characterEntityMap.emma,
      characterEntityMap.jake,
      'where we stand',
    );

    expect(result.line.length).toBeGreaterThan(0);
    expect(result.providerId).toBe('mock');
    expect(result.usedFallback).toBe(false);
  });

  it('runs through local llm-complete edge stub', async () => {
    const response = await llmComplete<{ line: string }>({
      callSite: CALL_SITES.dialogue,
      model: 'mock-dialogue-v1',
      messages: [{ role: 'user', content: 'test' }],
      metadata: { callSite: CALL_SITES.dialogue, characterId: 'emma' },
    });

    expect(response.data.line).toContain('awkward');
    expect(response.providerId).toBe('mock');
  });
});
