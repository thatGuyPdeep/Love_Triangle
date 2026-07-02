import type { ScenarioPack } from '../../types';
import { sunsetCafeCharacters } from './characters';
import { sunsetCafeLocations } from './locations';
import { sunsetCafeManifest } from './manifest';
import { sunsetCafeRelationshipSeeds } from './relationships';

export const sunsetCafePack: ScenarioPack = {
  manifest: sunsetCafeManifest,
  locations: sunsetCafeLocations,
  characters: sunsetCafeCharacters,
  relationshipSeeds: sunsetCafeRelationshipSeeds,
};
