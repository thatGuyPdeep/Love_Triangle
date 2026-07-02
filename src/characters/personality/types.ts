export type AttachmentStyle = 'secure' | 'anxious' | 'avoidant' | 'fearful';

export type LoveLanguage =
  'quality_time' | 'gifts' | 'acts_of_service' | 'physical_touch' | 'words';

export interface OceanTraits {
  openness: number;
  conscientiousness: number;
  extraversion: number;
  agreeableness: number;
  neuroticism: number;
}

export type ValuesVector = Record<string, number>;

export interface EmotionalTraits {
  jealousy: number;
  empathy: number;
  confidence: number;
  selfEsteem: number;
  patience: number;
  impulsiveness: number;
  forgiveness: number;
  manipulation: number;
  humour: number;
}

export interface PersonalityProfile {
  attachment: AttachmentStyle;
  ocean: OceanTraits;
  values: ValuesVector;
  traits: EmotionalTraits;
  primaryLoveLanguage: LoveLanguage;
  secondaryLoveLanguage?: LoveLanguage;
}
