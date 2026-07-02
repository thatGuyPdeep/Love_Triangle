import type { EntityId } from '@/core/ecs';
import type { SimulationEngine } from '@/core/scheduler';
import { getActiveScenarioTitle, getLastMockDialogue } from '@/core/engine/simulationSession';
import type {
  CharacterSnapshot,
  MemorySnapshot,
  PlayerActionSnapshot,
  RelationshipEdgeSnapshot,
  UISnapshot,
} from '@/types';
import { memoryRecallService } from '@/characters/memory';

function buildCharacterSnapshots(world: SimulationEngine['world']): CharacterSnapshot[] {
  const snapshots: CharacterSnapshot[] = [];

  for (const [entityId, identity] of world.components.identity.query()) {
    if (world.entities.getType(entityId) !== 'character') {
      continue;
    }

    const goal = world.components.goal.get(entityId);
    const emotion = world.components.emotion.get(entityId);
    const transform = world.components.transform.get(entityId);

    snapshots.push({
      entityId,
      characterId: identity.characterId,
      name: identity.name,
      role: identity.role,
      moodLabel: emotion?.moodLabel ?? 'Calm',
      currentGoal: goal?.current?.description ?? null,
      secretCount: world.components.secret.get(entityId)?.secrets.length ?? 0,
      roomId: transform?.roomId ?? 'unknown',
      position: transform?.position ?? { x: 0, y: 0, z: 0 },
    });
  }

  return snapshots.sort((a, b) => a.name.localeCompare(b.name));
}

function buildRelationshipSnapshots(world: SimulationEngine['world']): RelationshipEdgeSnapshot[] {
  const nameByEntity = new Map<EntityId, { name: string; characterId: string }>();

  for (const [entityId, identity] of world.components.identity.query()) {
    if (world.entities.getType(entityId) === 'character') {
      nameByEntity.set(entityId, { name: identity.name, characterId: identity.characterId });
    }
  }

  const edges: RelationshipEdgeSnapshot[] = [];

  for (const [fromEntityId, bundle] of world.components.relationship.query()) {
    const from = nameByEntity.get(fromEntityId);
    if (!from) {
      continue;
    }

    for (const edge of Object.values(bundle.outgoing)) {
      const to = nameByEntity.get(edge.toEntityId);
      if (!to) {
        continue;
      }

      if (edge.metrics.love < 30 && edge.metrics.trust < 50) {
        continue;
      }

      edges.push({
        fromCharacterId: from.characterId,
        fromName: from.name,
        toCharacterId: to.characterId,
        toName: to.name,
        trust: Math.round(edge.metrics.trust),
        love: Math.round(edge.metrics.love),
        attraction: Math.round(edge.metrics.attraction),
        state: edge.state,
      });
    }
  }

  return edges.sort((a, b) => b.love - a.love);
}

function buildMemorySnapshots(world: SimulationEngine['world']): MemorySnapshot[] {
  const snapshots: MemorySnapshot[] = [];

  for (const [entityId, identity] of world.components.identity.query()) {
    if (world.entities.getType(entityId) !== 'character') {
      continue;
    }

    const memory = world.components.memory.get(entityId);
    if (!memory) {
      continue;
    }

    const active = memory.records.filter((record) => !record.archived);
    const archived = memory.records.length - active.length;
    const emotion = world.components.emotion.get(entityId);
    const recalled = memoryRecallService.recall(
      memory,
      { characterId: identity.characterId, maxItems: 1, minConfidence: 0 },
      {
        day: world.clock.day,
        phase: world.clock.phase,
        tick: world.clock.tick,
      },
      emotion,
    );

    snapshots.push({
      characterId: identity.characterId,
      name: identity.name,
      activeCount: active.length,
      archivedCount: archived,
      topSummary: recalled[0]?.memory.summary ?? null,
    });
  }

  return snapshots.sort((a, b) => b.activeCount - a.activeCount);
}

function buildPlayerActionSnapshots(world: SimulationEngine['world']): PlayerActionSnapshot[] {
  return world
    .getPlayerActionHistory()
    .slice(-5)
    .reverse()
    .map((record) => ({
      id: record.id,
      rawInput: record.intent.rawInput,
      targetCharacterId: record.intent.targetCharacterIds[0] ?? 'unknown',
      status: record.status,
      outcome: record.outcome,
    }));
}

function countSocialEvents(world: SimulationEngine['world']): number {
  const socialTypes = new Set([
    'conversation.started',
    'conversation.utterance',
    'conversation.ended',
    'character.moved',
    'rumour.created',
    'rumour.spread',
    'rumour.believed',
    'rumour.rejected',
  ]);

  return world.events.getAll().filter((event) => socialTypes.has(event.type)).length;
}

export function worldToSnapshot(engine: SimulationEngine): UISnapshot {
  const { world } = engine;
  const { clock } = world;

  return {
    worldVersion: world.version,
    timestamp: {
      day: clock.day,
      phase: clock.phase,
      tick: clock.tick,
    },
    scenarioId: world.scenarioId,
    scenarioTitle: getActiveScenarioTitle(),
    isPaused: clock.paused,
    entityCount: world.entityCount(),
    characterCount: buildCharacterSnapshots(world).length,
    eventCount: world.eventCount(),
    dramaScore: world.dramaScore,
    seed: world.seed,
    characters: buildCharacterSnapshots(world),
    relationships: buildRelationshipSnapshots(world),
    memories: buildMemorySnapshots(world),
    pendingPlayerActions: world
      .getPlayerActionQueue()
      .filter((action) => action.status === 'pending').length,
    recentPlayerActions: buildPlayerActionSnapshots(world),
    playerKnowledgeCount: world.getPlayerKnowledge().length,
    socialEventCount: countSocialEvents(world),
    mockDialogue: getLastMockDialogue(),
  };
}

export type { EntityId };
