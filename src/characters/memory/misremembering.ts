import type { PersonalityComponent } from '@/core/ecs';
import { MEMORY_CONSTANTS } from './constants';
import { getActiveMemories } from './memoryStorage';
import type { DistortionFlag, MemoryComponent, MemoryRecord } from './types';

export function applyMisremembering(
  component: MemoryComponent,
  personality: PersonalityComponent,
  seed: string,
): MemoryComponent {
  const neuroticism = personality.ocean.neuroticism;
  const records = component.records.map((record) => {
    if (record.archived) {
      return record;
    }
    return maybeDistort(record, neuroticism, seed);
  });

  return { ...component, records };
}

function maybeDistort(
  record: MemoryRecord,
  neuroticism: number,
  seed: string,
): MemoryRecord {
  if (record.confidence >= MEMORY_CONSTANTS.MISREMEMBER_CONFIDENCE_MAX) {
    return record;
  }

  if (Math.abs(record.valence) < MEMORY_CONSTANTS.MISREMEMBER_VALENCE_MIN) {
    return record;
  }

  const probability = 0.1 + neuroticism * 0.2;
  if (deterministicRoll(seed, record.id) >= probability) {
    return record;
  }

  return applyDistortion(record);
}

function applyDistortion(record: MemoryRecord): MemoryRecord {
  const flag: DistortionFlag = 'emotional_exaggeration';
  const valenceShift = record.valence > 0 ? 0.2 : -0.2;

  return {
    ...record,
    valence: clamp11(record.valence + valenceShift),
    confidence: Math.max(0.05, record.confidence * 0.85),
    distortionFlags: record.distortionFlags.includes(flag)
      ? record.distortionFlags
      : [...record.distortionFlags, flag],
  };
}

function deterministicRoll(seed: string, memoryId: string): number {
  let hash = 0;
  const input = `${seed}:${memoryId}`;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return (hash % 1000) / 1000;
}

function clamp11(value: number): number {
  return Math.max(-1, Math.min(1, value));
}

export function countDistortedMemories(component: MemoryComponent): number {
  return getActiveMemories(component).filter((record) => record.distortionFlags.length > 0).length;
}
