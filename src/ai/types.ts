import type { MemoryRecallItem } from '@/characters/memory';
import type { GameTimestamp } from '@/types';

export type LLMMessageRole = 'system' | 'user' | 'assistant';

export interface LLMMessage {
  role: LLMMessageRole;
  content: string;
}

export interface LLMRequestMetadata {
  callSite: string;
  characterId?: string;
  scenarioId?: string | null;
}

export interface LLMRequest<TSchema = unknown> {
  model: string;
  messages: LLMMessage[];
  schema?: TSchema;
  temperature: number;
  maxTokens: number;
  metadata: LLMRequestMetadata;
}

export interface LLMUsage {
  tokensIn: number;
  tokensOut: number;
}

export interface LLMResponse<T> {
  data: T;
  usage: LLMUsage;
  model: string;
  providerId: string;
}

export interface VoiceProfile {
  vocabularyLevel: 'simple' | 'average' | 'articulate';
  sentenceLength: 'short' | 'mixed' | 'long';
  humorStyle?: 'dry' | 'warm' | 'sarcastic' | 'none';
  verbalTics?: string[];
  forbiddenPhrases?: string[];
  sampleLines: string[];
  emotionalExpressiveness: number;
}

export interface IdentitySnapshot {
  characterId: string;
  name: string;
  role: string;
  age: number;
}

export interface MoodSnapshot {
  moodLabel: string;
  valence: number;
  arousal: number;
  stress: number;
}

export interface PersonalitySnapshot {
  attachment: string;
  openness: number;
  conscientiousness: number;
  extraversion: number;
  agreeableness: number;
  neuroticism: number;
  primaryLoveLanguage: string;
}

export interface EdgeSnapshot {
  trust: number;
  love: number;
  attraction: number;
  state: string;
}

export interface LocationSnapshot {
  id: string;
  name: string;
  privacy: string;
}

export type KnowledgeChannel =
  | 'observation'
  | 'conversation'
  | 'rumour'
  | 'confession'
  | 'discovery'
  | 'inference'
  | 'player_message';

export interface ProvenanceRecord {
  channel: KnowledgeChannel;
  sourceCharacterId?: string;
  sourceEventId?: string;
}

export interface KnowledgeFact {
  id: string;
  content: string;
  subjectCharacterId?: string;
  confidence: number;
  provenance: ProvenanceRecord;
  acquiredAt: GameTimestamp;
}

export interface DialogueContextBundle {
  character: {
    identity: IdentitySnapshot;
    personality: PersonalitySnapshot;
    mood: MoodSnapshot;
    voiceProfile: VoiceProfile;
  };
  recalledMemories: MemoryRecallItem[];
  knownFacts: KnowledgeFact[];
  relationshipToListener: EdgeSnapshot | null;
  listener: IdentitySnapshot;
  location: LocationSnapshot;
  conversationTopic: string;
  prohibitedClaims: string[];
  scenarioTone: string;
  promptVersion: string;
}

export interface DialogueGenerationResult {
  line: string;
  nonVerbal?: string;
  deceptiveIntent?: boolean;
  providerId: string;
  usedFallback: boolean;
}

export interface ClaimScanResult {
  ok: boolean;
  violations: string[];
}

export interface ModerationResult {
  passed: boolean;
  category?: string;
  reason?: string;
}
