export type { MemoryComponent } from './types';
export { createMemoryComponent } from './memoryStorage';
export {
  encodeMemoryRecord,
  enforceActiveCap,
  getActiveMemories,
  findSimilarActiveMemory,
  reinforceMemory,
  computeImportance,
  resolveMemoryType,
} from './memoryStorage';
export { computeSalience, passesSalienceFilter } from './salience';
export { buildTemplateSummary } from './templateSummary';
export { applyDailyDecay } from './decay';
export { applyConsolidation } from './consolidation';
export { applyMisremembering, countDistortedMemories } from './misremembering';
export { rankMemories } from './recallRanking';
export { MemoryRecallService, memoryRecallService } from './MemoryRecallService';
export { MEMORY_CONSTANTS } from './constants';
export {
  impactToSalience,
  utteranceToEncoding,
  relationshipChangedToEncoding,
  secretRevealedToEncoding,
  emotionSpikeToEncoding,
} from './eventEncoding';
export type {
  MemoryRecord,
  MemoryId,
  MemoryType,
  MemorySource,
  DistortionFlag,
  EmotionTag,
  RecallContext,
  MemoryRecallItem,
  EncodingContext,
} from './types';
