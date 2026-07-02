# TDD Chapter 9: Data Schemas & API Contracts

## 9.1 Core Type IDs

```typescript
type CharacterId = string;
type EventId = string;
type LocationId = string;
type RumourId = string;
type FactId = string;
type MemoryId = string;
```

Branded types preferred in implementation.

## 9.2 SimEvent Schema

```typescript
interface SimEvent {
  id: EventId;
  type: SimEventType;
  timestamp: { day: number; phase: string; tick: number };
  actors: CharacterId[];
  witnesses: CharacterId[];
  locationId: LocationId;
  payload: SimEventPayload;
  causalParentId?: EventId;
  visibility: 'public' | 'private' | 'secret';
  dramaWeight: number;
}
```

## 9.3 SimEventType Enum

```typescript
type SimEventType =
  | 'conversation.started'
  | 'conversation.utterance'
  | 'conversation.ended'
  | 'relationship.changed'
  | 'memory.formed'
  | 'rumour.created'
  | 'rumour.spread'
  | 'secret.revealed'
  | 'secret.stress_peak'
  | 'player.action'
  | 'player.action_rejected'
  | 'character.moved'
  | 'character.emotion_spike'
  | 'phase.changed'
  | 'day.changed';
```

## 9.4 Relationship Edge Schema

```typescript
interface RelationshipEdge {
  fromId: CharacterId;
  toId: CharacterId;
  metrics: {
    trust: number;
    love: number;
    fear: number;
    respect: number;
    attraction: number;
    jealousy: number;
    suspicion: number;
    dependency: number;
    debt: number;
    familiarity: number;
  };
  state: 'stable' | 'strained' | 'broken' | 'recovering' | 'obsessive';
  historySummary: string;
  lastInteractionTick: number;
  tags: string[];
}
```

## 9.5 Knowledge Fact Schema

```typescript
interface KnowledgeFact {
  id: FactId;
  content: string;
  subjectCharacterId?: CharacterId;
  confidence: number;
  provenance: ProvenanceRecord;
  acquiredAt: GameTimestamp;
  expiresAt?: GameTimestamp;
}

interface ProvenanceRecord {
  channel: 'observation' | 'conversation' | 'rumour' | 'confession' | 'discovery' | 'inference';
  sourceCharacterId?: CharacterId;
  sourceEventId?: EventId;
  rumourChain?: RumourId[];
}
```

## 9.6 Player Intent Schema

```typescript
interface PlayerIntent {
  type: 'inform' | 'ask' | 'rumour' | 'comfort' | 'accuse' | 'mediate' | 'unknown';
  targetCharacterIds: CharacterId[];
  subject?: string;
  claimedTruth?: boolean;
  emotionalTone?: string;
  rawInput: string;
  parseConfidence: number;
}
```

## 9.7 Edge Function: llm-complete

**Request:**

```json
{
  "callSite": "dialogue",
  "model": "claude-3-5-sonnet",
  "messages": [...],
  "schema": { "type": "object", "properties": {...} },
  "metadata": { "characterId": "emma", "sessionId": "..." }
}
```

**Response:**

```json
{
  "data": { "line": "...", "nonVerbal": "..." },
  "usage": { "tokensIn": 1200, "tokensOut": 80 }
}
```

## 9.8 Scenario Manifest Schema

```typescript
interface ScenarioManifest {
  id: string;
  version: string;
  title: string;
  description: string;
  days: number;
  characters: CharacterDefinition[];
  locations: LocationDefinition[];
  initialRelationships: PartialRelationshipSeed[];
  pressureCurve: PressureConfig;
  voiceProfiles: Record<CharacterId, VoiceProfile>;
}
```

## 9.9 Versioning Policy

- `schemaVersion` semver
- Breaking changes increment minor with migration
- Scenario `version` independent

## 9.10 OpenAPI / Type Sync

Generate TS types from Zod schemas — single source of truth in `src/types/schemas/`.

## 9.11 Event Payload Typing

Use discriminated unions on `SimEventType` for payload type safety.
