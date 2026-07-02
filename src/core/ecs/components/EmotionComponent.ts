export type MoodLabel =
  'Calm' | 'Happy' | 'Anxious' | 'Angry' | 'Sad' | 'Excited' | 'Suspicious' | 'Hurt' | 'Content';

export interface EmotionComponent {
  valence: number;
  arousal: number;
  moodLabel: MoodLabel;
  stress: number;
}

export function createDefaultEmotion(partial: Partial<EmotionComponent> = {}): EmotionComponent {
  return {
    valence: partial.valence ?? 0.1,
    arousal: partial.arousal ?? 0.2,
    moodLabel: partial.moodLabel ?? 'Calm',
    stress: partial.stress ?? 0.1,
  };
}
