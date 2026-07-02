import type { EntityId } from '@/types';
import type { EventBus, EventFactory, SimEvent } from '@/core/events';
import type { World } from '@/core/world';
import {
  applyInteractionToBundle,
  applyMetricDelta,
  clampMetric,
  createRelationshipBundle,
  createRelationshipEdge,
  FAMILIARITY_PER_COLOCATED_TICK,
  getEdge,
  setEdge,
  withDerivedState,
  type InteractionImpactType,
} from '@/characters/relationships';

export interface ApplyInteractionParams {
  fromEntityId: EntityId;
  toEntityId: EntityId;
  toCharacterId: string;
  impactType: InteractionImpactType;
  causalEventId?: string;
  tick: number;
}

export function applyInteractionImpact(
  world: World,
  eventFactory: EventFactory,
  eventBus: EventBus,
  params: ApplyInteractionParams,
): void {
  const receiver = world.components.personality.get(params.toEntityId);
  if (!receiver) {
    return;
  }

  const bundle = world.components.relationship.get(params.fromEntityId) ?? createRelationshipBundle();
  const updated = applyInteractionToBundle(
    bundle,
    params.toEntityId,
    params.toCharacterId,
    params.impactType,
    receiver,
    params.tick,
  );

  world.components.relationship.set(params.fromEntityId, updated);
  emitRelationshipChanged(world, eventFactory, eventBus, params, updated.outgoing[params.toEntityId]);
}

function emitRelationshipChanged(
  world: World,
  eventFactory: EventFactory,
  eventBus: EventBus,
  params: ApplyInteractionParams,
  edge: ReturnType<typeof getEdge>,
): void {
  if (!edge) {
    return;
  }

  const fromIdentity = world.components.identity.get(params.fromEntityId);
  const event = eventFactory.create({
    type: 'relationship.changed',
    timestamp: {
      day: world.clock.day,
      phase: world.clock.phase,
      tick: world.clock.tick,
    },
    actors: [fromIdentity?.characterId ?? params.fromEntityId],
    payload: {
      fromEntityId: params.fromEntityId,
      toEntityId: params.toEntityId,
      toCharacterId: params.toCharacterId,
      impactType: params.impactType,
      metrics: edge.metrics,
      state: edge.state,
    },
    causalParentId: params.causalEventId,
    dramaWeight: 0.4,
  });

  world.recordEvent(event);
  eventBus.emit(event);
}

export function applyFamiliarityForCoLocatedCharacters(world: World): void {
  const characters: Array<{ entityId: EntityId; roomId: string }> = [];

  for (const [entityId, transform] of world.components.transform.query()) {
    if (world.entities.getType(entityId) !== 'character') {
      continue;
    }
    characters.push({ entityId, roomId: transform.roomId });
  }

  const tick = world.clock.tick;

  for (let i = 0; i < characters.length; i += 1) {
    for (let j = i + 1; j < characters.length; j += 1) {
      const a = characters[i];
      const b = characters[j];

      if (a.roomId !== b.roomId) {
        continue;
      }

      bumpFamiliarity(world, a.entityId, b.entityId, tick);
      bumpFamiliarity(world, b.entityId, a.entityId, tick);
    }
  }
}

function bumpFamiliarity(
  world: World,
  fromEntityId: EntityId,
  toEntityId: EntityId,
  tick: number,
): void {
  const bundle = world.components.relationship.get(fromEntityId) ?? createRelationshipBundle();
  const identity = world.components.identity.get(toEntityId);
  const slug = identity?.characterId ?? toEntityId;

  const existing =
    getEdge(bundle, toEntityId) ??
    createRelationshipEdge(toEntityId, slug, { lastInteractionTick: tick });

  const metrics = applyMetricDelta(existing.metrics, {
    familiarity: FAMILIARITY_PER_COLOCATED_TICK,
  });

  const updated = withDerivedState({
    ...existing,
    metrics: {
      ...metrics,
      familiarity: clampMetric(metrics.familiarity),
    },
    lastInteractionTick: tick,
  });

  world.components.relationship.set(fromEntityId, setEdge(bundle, updated));
}

export function parseUtteranceImpact(
  world: World,
  event: SimEvent,
): ApplyInteractionParams | null {
  if (event.type !== 'conversation.utterance') {
    return null;
  }

  const speakerId = event.payload.speakerEntityId;
  const listenerId = event.payload.listenerEntityId;
  const tags = event.payload.tags;

  if (typeof speakerId !== 'string' || typeof listenerId !== 'string' || !Array.isArray(tags)) {
    return null;
  }

  const listenerIdentity = world.components.identity.get(listenerId);
  if (!listenerIdentity) {
    return null;
  }

  let impactType: InteractionImpactType | null = null;
  if (tags.includes('compliment')) {
    impactType = 'compliment';
  } else if (tags.includes('insult')) {
    impactType = 'insult';
  }

  if (!impactType) {
    return null;
  }

  return {
    fromEntityId: speakerId,
    toEntityId: listenerId,
    toCharacterId: listenerIdentity.characterId,
    impactType,
    causalEventId: event.id,
    tick: event.timestamp.tick,
  };
}
