import type { RelationshipMetrics } from './types';

export const DEFAULT_RELATIONSHIP_METRICS: RelationshipMetrics = {
  trust: 50,
  love: 25,
  fear: 10,
  respect: 50,
  attraction: 20,
  jealousy: 10,
  suspicion: 15,
  dependency: 15,
  debt: 0,
  familiarity: 30,
};

export const METRIC_MIN = 0;
export const METRIC_MAX = 100;

export const FAMILIARITY_PER_COLOCATED_TICK = 0.01;

export const THRESHOLD_TRUST_COLLAPSE = 20;
export const THRESHOLD_SUSPICION_CRITICAL = 60;
export const THRESHOLD_LOVE_DEEPENING = 75;
export const THRESHOLD_JEALOUSY_CRISIS = 70;
