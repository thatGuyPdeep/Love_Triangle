export const PROMPT_VERSION = '1.0.0';

export const AI_CONFIG = {
  defaultModel: 'mock-dialogue-v1',
  openAiModel: 'gpt-4o-mini',
  dialogueMaxTokens: 180,
  dialogueTemperature: 0.75,
  maxRecalledMemories: 5,
  maxKnownFacts: 8,
  sessionTokenBudget: 120_000,
} as const;

export const CALL_SITES = {
  dialogue: 'dialogue',
  playerIntent: 'player_intent',
  memorySummary: 'memory_summary',
  dramaRecap: 'drama_recap',
} as const;
