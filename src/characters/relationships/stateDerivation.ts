import type { RelationshipEdge, RelationshipMetrics, RelationshipState } from './types';
import { THRESHOLD_SUSPICION_CRITICAL, THRESHOLD_TRUST_COLLAPSE } from './constants';

export function deriveRelationshipState(
  metrics: RelationshipMetrics,
): RelationshipState {
  if (metrics.trust < 15 && metrics.love > 50) {
    return 'obsessive';
  }
  if (metrics.trust < THRESHOLD_TRUST_COLLAPSE) {
    return 'broken';
  }
  if (metrics.trust < 40 || metrics.suspicion > THRESHOLD_SUSPICION_CRITICAL) {
    return 'strained';
  }
  if (metrics.trust > 60 && metrics.suspicion < 30) {
    return 'stable';
  }
  return 'recovering';
}

export function withDerivedState(edge: RelationshipEdge): RelationshipEdge {
  return {
    ...edge,
    state: deriveRelationshipState(edge.metrics),
  };
}
