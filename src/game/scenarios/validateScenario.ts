import type { ScenarioPack } from './types';

export function validateScenarioPack(pack: ScenarioPack): void {
  if (!pack.manifest.id) {
    throw new Error('Scenario manifest must have an id');
  }

  if (pack.characters.length === 0) {
    throw new Error('Scenario must define at least one character');
  }

  if (pack.locations.length === 0) {
    throw new Error('Scenario must define at least one location');
  }

  const locationIds = new Set(pack.locations.map((l) => l.id));
  const characterIds = new Set<string>();

  for (const character of pack.characters) {
    if (characterIds.has(character.id)) {
      throw new Error(`Duplicate character id: ${character.id}`);
    }
    characterIds.add(character.id);

    if (!locationIds.has(character.spawn.locationId)) {
      throw new Error(
        `Character ${character.id} spawns in unknown location ${character.spawn.locationId}`,
      );
    }

    if (character.goals.longTerm.length === 0) {
      throw new Error(`Character ${character.id} must have at least one long-term goal`);
    }
  }

  for (const seed of pack.relationshipSeeds) {
    if (!characterIds.has(seed.fromCharacterId)) {
      throw new Error(`Relationship seed unknown from: ${seed.fromCharacterId}`);
    }
    if (!characterIds.has(seed.toCharacterId)) {
      throw new Error(`Relationship seed unknown to: ${seed.toCharacterId}`);
    }
  }
}
