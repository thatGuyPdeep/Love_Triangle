import { describe, expect, it } from 'vitest';
import { parsePlayerIntent, validatePlayerIntent } from '@/game/player';
import { loadScenarioPack, sunsetCafePack } from '@/game/scenarios';

const CAST = [
  { id: 'emma', name: 'Emma' },
  { id: 'jake', name: 'Jake' },
  { id: 'liam', name: 'Liam' },
  { id: 'mia', name: 'Mia' },
];

describe('validatePlayerIntent', () => {
  it('rejects unknown or low-confidence intents', () => {
    const { world } = loadScenarioPack(sunsetCafePack, 'validate-seed');
    const intent = parsePlayerIntent('do something vague and unclear', CAST);
    const result = validatePlayerIntent(world, intent);

    expect(result.valid).toBe(false);
    expect(result.reason).toBeDefined();
  });

  it('accepts valid inform intents', () => {
    const { world } = loadScenarioPack(sunsetCafePack, 'validate-inform');
    const intent = parsePlayerIntent('Tell Jake that Emma seems distant', CAST);
    const result = validatePlayerIntent(world, intent);

    expect(result.valid).toBe(true);
  });
});
