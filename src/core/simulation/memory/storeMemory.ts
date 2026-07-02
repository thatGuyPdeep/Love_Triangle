import type { MemoryRecord } from '@/characters/memory';
import {
  encodeMemoryRecord,
  findSimilarActiveMemory,
  passesSalienceFilter,
  reinforceMemory,
  type EncodingContext,
} from '@/characters/memory';
import type { EventBus, EventFactory, SimEvent } from '@/core/events';
import type { World } from '@/core/world';
import type { EntityId } from '@/types';

export function storeMemoryForEntity(
  world: World,
  eventFactory: EventFactory,
  eventBus: EventBus,
  entityId: EntityId,
  context: EncodingContext,
  participantName: string,
  causalEvent: SimEvent,
): boolean {
  const personality = world.components.personality.get(entityId);
  const memoryComponent = world.components.memory.get(entityId);
  if (!personality || !memoryComponent) {
    return false;
  }

  if (
    !passesSalienceFilter({
      emotionalIntensity: context.emotionalIntensity,
      relationshipDelta: context.relationshipDelta,
      secretSeverity: context.secretSeverity,
    })
  ) {
    return false;
  }

  const similar = findSimilarActiveMemory(
    memoryComponent,
    context.participants,
    context.emotionalTag,
  );

  if (similar) {
    world.components.memory.set(entityId, reinforceMemory(memoryComponent, similar.id));
    return true;
  }

  const encoded = encodeMemoryRecord(
    memoryComponent,
    context,
    personality,
    causalEvent.timestamp,
    participantName,
  );

  if (!encoded) {
    return false;
  }

  world.components.memory.set(entityId, encoded.component);
  emitMemoryFormed(world, eventFactory, eventBus, encoded.record, causalEvent);
  return true;
}

function emitMemoryFormed(
  world: World,
  eventFactory: EventFactory,
  eventBus: EventBus,
  record: MemoryRecord,
  causalEvent: SimEvent,
): void {
  const event = eventFactory.create({
    type: 'memory.formed',
    timestamp: {
      day: world.clock.day,
      phase: world.clock.phase,
      tick: world.clock.tick,
    },
    actors: [record.characterId],
    payload: {
      memoryId: record.id,
      characterId: record.characterId,
      memoryType: record.type,
      importance: record.importance,
      summary: record.summary,
    },
    causalParentId: causalEvent.id,
    dramaWeight: 0.3,
  });

  world.recordEvent(event);
  eventBus.emit(event);
}

export function resolveCharacterName(world: World, characterId: string): string {
  for (const [, identity] of world.components.identity.query()) {
    if (identity.characterId === characterId) {
      return identity.name;
    }
  }
  return characterId;
}

export function resolveEntityByCharacterId(
  world: World,
  characterId: string,
): EntityId | undefined {
  for (const [entityId, identity] of world.components.identity.query()) {
    if (identity.characterId === characterId) {
      return entityId;
    }
  }
  return undefined;
}
