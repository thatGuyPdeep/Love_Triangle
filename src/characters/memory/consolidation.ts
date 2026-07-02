import type { PersonalityComponent } from '@/core/ecs';
import type { GameTimestamp } from '@/types';
import { MEMORY_CONSTANTS } from './constants';
import {
  createMemoryId,
  enforceActiveCap,
  getActiveMemories,
} from './memoryStorage';
import { buildTemplateSummary } from './templateSummary';
import type { MemoryComponent, MemoryRecord } from './types';

export function applyConsolidation(
  component: MemoryComponent,
  personality: PersonalityComponent,
  now: GameTimestamp,
  participantName: string,
): MemoryComponent {
  const active = getActiveMemories(component);
  let next = component;

  for (const episodic of active) {
    if (episodic.type !== 'episodic' && episodic.type !== 'flashbulb') {
      continue;
    }

    const ageDays = now.day - episodic.gameTime.day;
    if (
      episodic.importance < MEMORY_CONSTANTS.CONSOLIDATION_IMPORTANCE ||
      ageDays < MEMORY_CONSTANTS.CONSOLIDATION_MIN_AGE_DAYS
    ) {
      continue;
    }

    const semantic = createSemanticFromEpisodic(
      next,
      episodic,
      personality,
      now,
      participantName,
    );

    next = {
      records: [
        ...semantic.component.records.map((record) =>
          record.id === episodic.id ? { ...record, archived: true } : record,
        ),
      ],
      nextMemoryNumber: semantic.component.nextMemoryNumber,
    };
  }

  return enforceActiveCap(next);
}

function createSemanticFromEpisodic(
  component: MemoryComponent,
  episodic: MemoryRecord,
  personality: PersonalityComponent,
  now: GameTimestamp,
  participantName: string,
): { component: MemoryComponent } {
  const primaryParticipant = episodic.participants[0] ?? participantName;
  const summary = `I have come to believe something about ${primaryParticipant} from what happened.`;

  const record: MemoryRecord = {
    id: createMemoryId(episodic.characterId, component.nextMemoryNumber),
    characterId: episodic.characterId,
    type: 'semantic',
    summary,
    participants: episodic.participants,
    locationId: episodic.locationId,
    gameTime: { ...now },
    emotionalTag: episodic.emotionalTag,
    importance: Math.min(1, episodic.importance * 0.9),
    confidence: Math.min(1, episodic.confidence * 0.85 + personality.ocean.conscientiousness * 0.05),
    valence: episodic.valence,
    source: episodic.source,
    relatedMemoryIds: [episodic.id],
    distortionFlags: [],
    archived: false,
  };

  const templateFallback = buildTemplateSummary(primaryParticipant, episodic.emotionalTag);
  if (record.summary.length < 10) {
    record.summary = templateFallback;
  }

  return {
    component: {
      records: [...component.records, record],
      nextMemoryNumber: component.nextMemoryNumber + 1,
    },
  };
}
