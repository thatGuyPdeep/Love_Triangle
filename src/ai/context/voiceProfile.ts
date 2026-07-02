import type { PersonalityComponent } from '@/core/ecs';
import type { VoiceProfile } from '@/ai/types';

export function deriveVoiceProfile(
  personality: PersonalityComponent,
  sampleLines: string[] = [],
): VoiceProfile {
  const openness = personality.ocean.openness;
  const extraversion = personality.ocean.extraversion;

  return {
    vocabularyLevel: openness > 0.65 ? 'articulate' : openness > 0.4 ? 'average' : 'simple',
    sentenceLength: extraversion > 0.6 ? 'mixed' : 'short',
    humorStyle: personality.traits.humour > 0.6 ? 'warm' : personality.traits.humour < 0.3 ? 'none' : 'dry',
    verbalTics: extraversion > 0.55 ? ['honestly,', 'look,'] : undefined,
    forbiddenPhrases: ['as an AI', 'game mechanics', 'quest'],
    sampleLines:
      sampleLines.length > 0
        ? sampleLines
        : ['I just need a minute to think.', 'Can we not do this here?'],
    emotionalExpressiveness: Math.min(1, personality.traits.empathy * 0.6 + personality.ocean.neuroticism * 0.4),
  };
}
