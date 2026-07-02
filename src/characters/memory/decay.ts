import type { PersonalityComponent } from '@/core/ecs';
import { MEMORY_CONSTANTS } from './constants';
import type { MemoryComponent, MemoryRecord } from './types';

export function applyDailyDecay(
  component: MemoryComponent,
  personality: PersonalityComponent,
): MemoryComponent {
  const conscientiousness = personality.ocean.conscientiousness;

  const records = component.records.map((record) => {
    if (record.archived) {
      return record;
    }
    return decayRecord(record, conscientiousness);
  });

  return { ...component, records };
}

function decayRecord(
  record: MemoryRecord,
  conscientiousness: number,
): MemoryRecord {
  const baseRate = MEMORY_CONSTANTS.BASE_DECAY[record.type];
  const decayRate = baseRate * (1 - conscientiousness * 0.2);

  const importance = record.importance * (1 - decayRate);
  const confidence = record.confidence * (1 - decayRate * 0.8);

  const archived = importance < MEMORY_CONSTANTS.ARCHIVE_THRESHOLD;

  return {
    ...record,
    importance,
    confidence,
    archived: archived || record.archived,
  };
}
