import type { Goal } from '@/characters/goals';
import type { PersonalityProfile } from '@/characters/personality';
import type { RelationshipSeed } from '@/characters/relationships';
import type { EmotionComponent, Secret } from '@/core/ecs';

export interface ScenarioManifest {
  id: string;
  version: string;
  title: string;
  description: string;
  days: number;
  playerFraming: string;
  pressure: PressureConfig;
}

export interface PressureConfig {
  rumourEnabledDay: number;
  jealousyMultiplier: number;
  debtRevealPressureDay: number;
  miaManipulationBias: number;
}

export type LocationPrivacy = 'public' | 'semi_private' | 'private';

export interface LocationDefinition {
  id: string;
  name: string;
  privacy: LocationPrivacy;
  capacity: number;
  adjacent: string[];
}

export interface CharacterSpawn {
  locationId: string;
  position: { x: number; y: number; z: number };
}

export interface CharacterDefinition {
  id: string;
  name: string;
  age: number;
  role: string;
  portraitId: string;
  spawn: CharacterSpawn;
  personality: PersonalityProfile;
  emotion?: Partial<EmotionComponent>;
  goals: {
    longTerm: Goal[];
    shortTerm?: Goal[];
  };
  secrets: Secret[];
}

export interface ScenarioPack {
  manifest: ScenarioManifest;
  locations: LocationDefinition[];
  characters: CharacterDefinition[];
  relationshipSeeds: RelationshipSeed[];
}
