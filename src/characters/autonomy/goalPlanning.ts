import type { Goal, GoalStack } from '@/characters/goals';
import type { RelationshipBundleComponent } from '@/characters/relationships';
import type { EntityId } from '@/types';

export function planShortTermGoals(
  characterId: string,
  characterName: string,
  bundle: RelationshipBundleComponent | undefined,
  _existing: GoalStack,
): Goal[] {
  const planned: Goal[] = [];
  if (!bundle) {
    return planned;
  }

  for (const edge of Object.values(bundle.outgoing)) {
    if (edge.metrics.love >= 60 && edge.bondType === 'romantic') {
      planned.push({
        id: `${characterId}_st_romance_${edge.toCharacterId}`,
        description: `Spend time with ${edge.toCharacterId}`,
        priority: 2,
        type: 'short_term',
      });
    }

    if (edge.metrics.suspicion >= 50) {
      planned.push({
        id: `${characterId}_st_suspect_${edge.toCharacterId}`,
        description: `Figure out what ${edge.toCharacterId} is hiding`,
        priority: 3,
        type: 'short_term',
      });
    }

    if (edge.metrics.jealousy >= 55) {
      planned.push({
        id: `${characterId}_st_jealous_${edge.toCharacterId}`,
        description: `Watch ${edge.toCharacterId} closely`,
        priority: 2,
        type: 'short_term',
      });
    }
  }

  if (planned.length === 0) {
    planned.push({
      id: `${characterId}_st_social`,
      description: `${characterName} wants to keep the peace at the café`,
      priority: 1,
      type: 'short_term',
    });
  }

  return planned.slice(0, 3);
}

export function mergeGoalStack(existing: GoalStack, shortTerm: Goal[]): GoalStack {
  const current = shortTerm[0] ?? existing.current;

  return {
    ...existing,
    shortTerm,
    current,
  };
}

export function findEntityIdByCharacterId(
  identities: Array<[EntityId, { characterId: string }]>,
  characterId: string,
): EntityId | undefined {
  const match = identities.find(([, identity]) => identity.characterId === characterId);
  return match?.[0];
}
