import type { EntityId } from '@/types';
import type { PersonalityComponent } from '@/core/ecs';
import {
  DEFAULT_RELATIONSHIP_METRICS,
  METRIC_MAX,
  METRIC_MIN,
} from './constants';
import { applyImpactToMetrics, getBaseImpact } from './deltaFormulas';
import { deriveRelationshipState, withDerivedState } from './stateDerivation';
import type {
  BondType,
  InteractionImpactType,
  MetricDelta,
  PartialRelationshipMetrics,
  RelationshipBundleComponent,
  RelationshipEdge,
  RelationshipMetrics,
  RelationshipSeed,
} from './types';

export function createRelationshipBundle(
  partial: Partial<RelationshipBundleComponent> = {},
): RelationshipBundleComponent {
  return { outgoing: partial.outgoing ?? {} };
}

export function createRelationshipEdge(
  toEntityId: EntityId,
  toCharacterId: string,
  partial: {
    metrics?: PartialRelationshipMetrics;
    bondType?: BondType;
    tags?: string[];
    lastInteractionTick?: number;
  } = {},
): RelationshipEdge {
  const metrics: RelationshipMetrics = {
    ...DEFAULT_RELATIONSHIP_METRICS,
    ...partial.metrics,
  };

  const edge: RelationshipEdge = {
    toEntityId,
    toCharacterId,
    metrics,
    state: deriveRelationshipState(metrics),
    bondType: partial.bondType ?? 'platonic',
    tags: partial.tags ?? [],
    historySummary: '',
    lastInteractionTick: partial.lastInteractionTick ?? 0,
    interactionCount: 0,
  };

  return withDerivedState(edge);
}

export function clampMetric(value: number): number {
  return Math.min(METRIC_MAX, Math.max(METRIC_MIN, value));
}

export function applyMetricDelta(
  metrics: RelationshipMetrics,
  delta: MetricDelta,
): RelationshipMetrics {
  const next = { ...metrics };

  for (const key of Object.keys(delta) as (keyof RelationshipMetrics)[]) {
    const change = delta[key];
    if (change === undefined) {
      continue;
    }
    next[key] = clampMetric(next[key] + change);
  }

  return next;
}

export function getEdge(
  bundle: RelationshipBundleComponent,
  toEntityId: EntityId,
): RelationshipEdge | undefined {
  return bundle.outgoing[toEntityId];
}

export function setEdge(
  bundle: RelationshipBundleComponent,
  edge: RelationshipEdge,
): RelationshipBundleComponent {
  return {
    outgoing: {
      ...bundle.outgoing,
      [edge.toEntityId]: withDerivedState(edge),
    },
  };
}

export function applyInteractionToBundle(
  bundle: RelationshipBundleComponent,
  toEntityId: EntityId,
  toCharacterId: string,
  impactType: InteractionImpactType,
  receiver: PersonalityComponent,
  tick: number,
): RelationshipBundleComponent {
  const existing =
    getEdge(bundle, toEntityId) ??
    createRelationshipEdge(toEntityId, toCharacterId, { lastInteractionTick: tick });

  const delta = applyImpactToMetrics(getBaseImpact(impactType), receiver);
  const metrics = applyMetricDelta(existing.metrics, delta);

  const updated = withDerivedState({
    ...existing,
    metrics,
    lastInteractionTick: tick,
    interactionCount: existing.interactionCount + 1,
  });

  return setEdge(bundle, updated);
}

export function seedRelationshipBundles(
  characterEntityMap: Record<string, EntityId>,
  seeds: RelationshipSeed[],
  tick = 0,
): Record<EntityId, RelationshipBundleComponent> {
  const bundles: Record<EntityId, RelationshipBundleComponent> = {};

  for (const entityId of Object.values(characterEntityMap)) {
    bundles[entityId] = createRelationshipBundle();
  }

  for (const seed of seeds) {
    const fromEntityId = characterEntityMap[seed.fromCharacterId];
    const toEntityId = characterEntityMap[seed.toCharacterId];

    if (!fromEntityId || !toEntityId) {
      throw new Error(
        `Relationship seed references unknown character: ${seed.fromCharacterId} -> ${seed.toCharacterId}`,
      );
    }

    const bundle = bundles[fromEntityId] ?? createRelationshipBundle();
    const edge = createRelationshipEdge(toEntityId, seed.toCharacterId, {
      metrics: seed.metrics,
      bondType: seed.bondType,
      tags: seed.tags,
      lastInteractionTick: tick,
    });

    bundles[fromEntityId] = setEdge(bundle, edge);
  }

  return bundles;
}
