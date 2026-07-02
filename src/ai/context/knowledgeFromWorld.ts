import type { World } from '@/core/world';
import type { KnowledgeFact, KnowledgeChannel, DialogueContextBundle } from '@/ai/types';import { AI_CONFIG } from '@/ai/config';

export function collectKnownFacts(world: World, characterId: string): KnowledgeFact[] {
  const facts: KnowledgeFact[] = [];

  for (const event of world.events.getAll()) {
    if (event.type !== 'knowledge.gained') {
      continue;
    }

    const subjectId = event.payload.characterId;
    if (subjectId !== characterId) {
      continue;
    }

    const description = event.payload.description;
    const confidence = typeof event.payload.confidence === 'number' ? event.payload.confidence : 0.5;
    const channel = normalizeChannel(event.payload.channel);

    const factId = event.payload.factId;
    facts.push({
      id: typeof factId === 'string' ? factId : event.id,
      content: typeof description === 'string' ? description : `Learned something at tick ${String(event.timestamp.tick)}`,
      subjectCharacterId:
        typeof event.payload.subjectCharacterId === 'string'
          ? event.payload.subjectCharacterId
          : undefined,
      confidence,
      provenance: {
        channel,
        sourceCharacterId: event.actors[0],
        sourceEventId: event.causalParentId,
      },
      acquiredAt: { ...event.timestamp },
    });
  }

  return facts
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, AI_CONFIG.maxKnownFacts);
}

export function collectProhibitedClaims(world: World, speakerCharacterId: string): string[] {
  const prohibited = new Set<string>();

  for (const [entityId, identity] of world.components.identity.query()) {
    if (world.entities.getType(entityId) !== 'character') {
      continue;
    }

    const secrets = world.components.secret.get(entityId)?.secrets ?? [];
    for (const secret of secrets) {
      const speakerKnows =
        identity.characterId === speakerCharacterId || secret.knownBy.includes(speakerCharacterId);

      if (!speakerKnows) {
        prohibited.add(secret.content);
        prohibited.add(`${identity.name}'s secret about ${secret.type}`);
      }
    }
  }

  return [...prohibited];
}

export function findGroundTruthLeaks(
  bundle: DialogueContextBundle,
  world: World,
  speakerCharacterId: string,
): string[] {  const prohibited = collectProhibitedClaims(world, speakerCharacterId);
  const leaks: string[] = [];

  const haystack = [
    ...bundle.knownFacts.map((fact) => fact.content),
    ...bundle.recalledMemories.map((item) => item.memory.summary),
    bundle.conversationTopic,
  ]
    .join(' ')
    .toLowerCase();

  for (const claim of prohibited) {
    if (claim.length >= 12 && haystack.includes(claim.toLowerCase())) {
      leaks.push(claim);
    }
  }

  return leaks;
}

function normalizeChannel(value: unknown): KnowledgeChannel {  if (typeof value !== 'string') {
    return 'observation';
  }

  const allowed: KnowledgeChannel[] = [
    'observation',
    'conversation',
    'rumour',
    'confession',
    'discovery',
    'inference',
    'player_message',
  ];

  return allowed.includes(value as KnowledgeChannel) ? (value as KnowledgeChannel) : 'observation';
}

export function collectSpeakerBeliefsFromMemories(
  world: World,
  speakerEntityId: string,
): KnowledgeFact[] {  const memory = world.components.memory.get(speakerEntityId);
  if (!memory) {
    return [];
  }

  return memory.records
    .filter((record) => !record.archived)
    .slice(0, 3)
    .map((record) => ({
      id: record.id,
      content: record.summary,
      confidence: record.confidence,
      provenance: { channel: 'inference' as const },
      acquiredAt: { ...record.gameTime },
      subjectCharacterId: record.participants[0],
    }));
}
