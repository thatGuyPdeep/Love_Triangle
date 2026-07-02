import {
  createBehaviorComponent,
  createDefaultEmotion,
  createGoalComponent,
  createIdentityComponent,
  createMemoryComponent,
  createPersonalityComponent,
  createRelationshipBundle,
  createSecretComponent,
  createTransformComponent,
} from '@/core/ecs';
import { seedRelationshipBundles } from '@/characters/relationships';
import { World } from '@/core/world';
import type { ScenarioPack } from './types';
import { validateScenarioPack } from './validateScenario';

export interface LoadScenarioResult {
  world: World;
  characterEntityMap: Record<string, string>;
}

export function loadScenarioPack(pack: ScenarioPack, seed: string): LoadScenarioResult {
  validateScenarioPack(pack);

  const world = World.createEmpty({ seed, scenarioId: pack.manifest.id });
  const characterEntityMap: Record<string, string> = {};

  for (const location of pack.locations) {
    world.createEntity({
      type: 'location',
      identity: createIdentityComponent({
        characterId: location.id,
        name: location.name,
        age: 0,
        role: 'location',
        portraitId: location.id,
      }),
      transform: createTransformComponent({ roomId: location.id }),
    });
  }

  for (const character of pack.characters) {
    const entityId = world.createEntity({
      type: 'character',
      identity: createIdentityComponent({
        characterId: character.id,
        name: character.name,
        age: character.age,
        role: character.role,
        portraitId: character.portraitId,
      }),
      transform: createTransformComponent({
        roomId: character.spawn.locationId,
        position: character.spawn.position,
      }),
      personality: createPersonalityComponent(character.personality),
      emotion: createDefaultEmotion(character.emotion),
      goal: createGoalComponent({
        longTerm: character.goals.longTerm,
        shortTerm: character.goals.shortTerm,
      }),
      secret: createSecretComponent(character.secrets),
      memory: createMemoryComponent(),
      behavior: createBehaviorComponent(),
    });

    characterEntityMap[character.id] = entityId;
  }

  const bundles = seedRelationshipBundles(characterEntityMap, pack.relationshipSeeds);
  for (const [entityId, bundle] of Object.entries(bundles)) {
    world.components.relationship.set(entityId, bundle);
  }

  // Empty bundles for characters without seeds still exist via seedRelationshipBundles
  for (const entityId of Object.values(characterEntityMap)) {
    if (!world.components.relationship.has(entityId)) {
      world.components.relationship.set(entityId, createRelationshipBundle());
    }
  }

  world.setScenarioConfig(pack.locations, pack.manifest.pressure);
  world.bumpVersion();

  return { world, characterEntityMap };
}
