import { describe, expect, it } from 'vitest';
import { contextAssembler, findGroundTruthLeaks } from '@/ai/context';
import { loadScenarioPack, sunsetCafePack } from '@/game/scenarios';

describe('ContextAssembler', () => {
  it('builds a stable dialogue bundle snapshot for emma speaking to jake', () => {
    const { world, characterEntityMap } = loadScenarioPack(sunsetCafePack, 'context-snapshot');
    const bundle = contextAssembler.assemble(world, {
      speakerEntityId: characterEntityMap.emma,
      listenerEntityId: characterEntityMap.jake,
      conversationTopic: 'trust and honesty',
    });

    expect(bundle).toMatchObject({
      character: {
        identity: { characterId: 'emma', name: 'Emma' },
      },
      listener: { characterId: 'jake', name: 'Jake' },
      conversationTopic: 'trust and honesty',
      promptVersion: '1.0.0',
    });

    expect(bundle.prohibitedClaims.length).toBeGreaterThan(0);
    expect(bundle.knownFacts.every((fact) => !fact.content.includes('Hidden debt'))).toBe(true);
  });

  it('does not leak other characters secrets into known facts', () => {
    const { world, characterEntityMap } = loadScenarioPack(sunsetCafePack, 'ground-truth');
    const bundle = contextAssembler.assemble(world, {
      speakerEntityId: characterEntityMap.emma,
      listenerEntityId: characterEntityMap.jake,
    });

    const leaks = findGroundTruthLeaks(bundle, world, 'emma');
    expect(leaks).toEqual([]);
  });
});
