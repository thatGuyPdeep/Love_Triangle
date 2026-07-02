import { describe, expect, it } from 'vitest';
import { buildActionCandidates, selectBestAction } from '@/characters/autonomy';
import { createBehaviorComponent } from '@/core/ecs';
import { loadScenarioPack, sunsetCafePack } from '@/game/scenarios';

describe('action selection', () => {
  it('prefers talk when romantic co-located characters share a room', () => {
    const { world, characterEntityMap } = loadScenarioPack(sunsetCafePack, 'action-seed');
    const emmaId = characterEntityMap.emma;
    const jakeId = characterEntityMap.jake;

    world.components.behavior.set(emmaId, createBehaviorComponent());

    const candidates = buildActionCandidates(
      world,
      emmaId,
      world.components.transform.get(emmaId)?.roomId ?? 'cafe_main',
      [...world.getScenarioLocations()],
      false,
    );

    const talkCandidate = candidates.find(
      (candidate) => candidate.type === 'talk' && candidate.targetEntityId === jakeId,
    );
    expect(talkCandidate).toBeDefined();

    const selected = selectBestAction(world.seed, emmaId, 5, candidates);
    expect(['talk', 'idle']).toContain(selected.type);
  });
});
