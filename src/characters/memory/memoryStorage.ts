import type { PersonalityComponent } from '@/core/ecs';
import type { GameTimestamp } from '@/types';
import { MEMORY_CONSTANTS } from './constants';
import { computeSalience } from './salience';
import { buildTemplateSummary } from './templateSummary';
import type {
  EncodingContext,
  MemoryComponent,
  MemoryId,
  MemoryRecord,
  MemoryType,
} from './types';

export function createMemoryComponent(): MemoryComponent {
  return { records: [], nextMemoryNumber: 1 };
}

export function createMemoryId(characterId: string, number: number): MemoryId {
  return `mem_${characterId}_${String(number)}`;
}

export function getActiveMemories(component: MemoryComponent): MemoryRecord[] {
  return component.records.filter((record) => !record.archived);
}

export function computeImportance(
  salienceInput: { emotionalIntensity: number; relationshipDelta: number; secretSeverity: number },
  personality: PersonalityComponent,
  repetitionBonus = 0,
): number {
  const baseSalience = computeSalience(salienceInput);
  const neuroticism = personality.ocean.neuroticism;

  const importance =
    baseSalience * (1 + neuroticism * 0.3) * (1 + repetitionBonus);

  return clamp01(importance);
}

export function resolveMemoryType(emotionalIntensity: number): MemoryType {
  if (emotionalIntensity > MEMORY_CONSTANTS.FLASHBULB_INTENSITY) {
    return 'flashbulb';
  }
  return 'episodic';
}

export function encodeMemoryRecord(
  component: MemoryComponent,
  context: EncodingContext,
  personality: PersonalityComponent,
  gameTime: GameTimestamp,
  participantName: string,
): { component: MemoryComponent; record: MemoryRecord } | null {
  const salienceInput = {
    emotionalIntensity: context.emotionalIntensity,
    relationshipDelta: context.relationshipDelta,
    secretSeverity: context.secretSeverity,
  };

  const importance = computeImportance(salienceInput, personality);
  const type = resolveMemoryType(context.emotionalIntensity);
  const id = createMemoryId(context.characterId, component.nextMemoryNumber);

  const record: MemoryRecord = {
    id,
    characterId: context.characterId,
    type,
    episodeRef: context.episodeRef,
    summary: buildTemplateSummary(participantName, context.emotionalTag),
    participants: context.participants,
    locationId: context.locationId,
    gameTime: { ...gameTime },
    emotionalTag: context.emotionalTag,
    importance,
    confidence: clamp01(0.7 + personality.ocean.conscientiousness * 0.2),
    valence: clamp11(context.valence),
    source: context.source,
    relatedMemoryIds: [],
    distortionFlags: [],
    archived: false,
  };

  let nextComponent: MemoryComponent = {
    records: [...component.records, record],
    nextMemoryNumber: component.nextMemoryNumber + 1,
  };

  nextComponent = enforceActiveCap(nextComponent);

  return { component: nextComponent, record };
}

export function enforceActiveCap(component: MemoryComponent): MemoryComponent {
  const active = getActiveMemories(component);
  if (active.length <= MEMORY_CONSTANTS.ACTIVE_CAP) {
    return component;
  }

  const sorted = [...active].sort(
    (a, b) => a.importance * a.confidence - b.importance * b.confidence,
  );

  const overflow = active.length - MEMORY_CONSTANTS.ACTIVE_CAP;
  const toArchive = new Set(sorted.slice(0, overflow).map((record) => record.id));

  return {
    ...component,
    records: component.records.map((record) =>
      toArchive.has(record.id) ? { ...record, archived: true } : record,
    ),
  };
}

export function findSimilarActiveMemory(
  component: MemoryComponent,
  participants: string[],
  emotionalTag: string,
): MemoryRecord | undefined {
  const key = participants.slice().sort().join('|');
  return getActiveMemories(component).find(
    (record) =>
      record.participants.slice().sort().join('|') === key &&
      record.emotionalTag === emotionalTag,
  );
}

export function reinforceMemory(
  component: MemoryComponent,
  memoryId: MemoryId,
): MemoryComponent {
  return {
    ...component,
    records: component.records.map((record) =>
      record.id === memoryId
        ? {
            ...record,
            importance: clamp01(record.importance + MEMORY_CONSTANTS.REINFORCEMENT_BONUS),
          }
        : record,
    ),
  };
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function clamp11(value: number): number {
  return Math.max(-1, Math.min(1, value));
}
