import type { EntityId } from '@/types';

export type BondType = 'romantic' | 'platonic' | 'mixed';

export type RelationshipState =
  | 'stable'
  | 'strained'
  | 'broken'
  | 'recovering'
  | 'obsessive';

export interface RelationshipMetrics {
  trust: number;
  love: number;
  fear: number;
  respect: number;
  attraction: number;
  jealousy: number;
  suspicion: number;
  dependency: number;
  debt: number;
  familiarity: number;
}

export type PartialRelationshipMetrics = Partial<RelationshipMetrics>;

export interface RelationshipEdge {
  toEntityId: EntityId;
  toCharacterId: string;
  metrics: RelationshipMetrics;
  state: RelationshipState;
  bondType: BondType;
  tags: string[];
  historySummary: string;
  lastInteractionTick: number;
  interactionCount: number;
}

export interface RelationshipBundleComponent {
  outgoing: Record<EntityId, RelationshipEdge>;
}

export interface RelationshipSeed {
  fromCharacterId: string;
  toCharacterId: string;
  metrics: PartialRelationshipMetrics;
  bondType?: BondType;
  tags?: string[];
}

export type MetricDelta = Partial<RelationshipMetrics>;

export type InteractionImpactType =
  | 'compliment'
  | 'insult'
  | 'betrayal_witnessed'
  | 'secret_discovered'
  | 'confession_accepted'
  | 'confession_rejected'
  | 'favor_done'
  | 'rumour_believed_negative';
