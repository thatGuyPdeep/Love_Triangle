import type { EmotionTag } from './types';

export function buildTemplateSummary(
  participantName: string,
  emotionalTag: EmotionTag,
): string {
  const feeling = emotionToFeeling(emotionalTag);
  return `Something happened with ${participantName} that made me feel ${feeling}.`;
}

function emotionToFeeling(tag: EmotionTag): string {
  switch (tag) {
    case 'joy':
      return 'happy';
    case 'anger':
      return 'angry';
    case 'fear':
      return 'afraid';
    case 'sadness':
      return 'sad';
    case 'surprise':
      return 'surprised';
    case 'disgust':
      return 'uneasy';
    case 'anxiety':
      return 'anxious';
    default:
      return 'unsettled';
  }
}
