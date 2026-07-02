import { memoryRecallService } from '@/characters/memory';
import { AI_CONFIG, PROMPT_VERSION } from '@/ai/config';
import type { DialogueContextBundle } from '@/ai/types';
import type { World } from '@/core/world';
import {
  collectKnownFacts,
  collectProhibitedClaims,
  collectSpeakerBeliefsFromMemories,
} from './knowledgeFromWorld';
import { deriveVoiceProfile } from './voiceProfile';

export interface AssembleDialogueContextInput {
  speakerEntityId: string;
  listenerEntityId: string;
  conversationTopic?: string;
}

export class ContextAssembler {
  assemble(world: World, input: AssembleDialogueContextInput): DialogueContextBundle {
    const speakerIdentity = world.components.identity.get(input.speakerEntityId);
    const listenerIdentity = world.components.identity.get(input.listenerEntityId);
    const speakerPersonality = world.components.personality.get(input.speakerEntityId);
    const speakerEmotion = world.components.emotion.get(input.speakerEntityId);
    const speakerTransform = world.components.transform.get(input.speakerEntityId);
    const relationshipBundle = world.components.relationship.get(input.speakerEntityId);

    if (!speakerIdentity || !listenerIdentity || !speakerPersonality || !speakerEmotion) {
      throw new Error('Missing components for dialogue context assembly.');
    }

    const roomId = speakerTransform?.roomId ?? 'unknown';
    const locationDef = world.getScenarioLocations().find((entry) => entry.id === roomId);

    const recalledMemories = memoryRecallService.recall(
      world.components.memory.get(input.speakerEntityId) ?? { records: [], nextMemoryNumber: 1 },
      {
        characterId: speakerIdentity.characterId,
        participantId: listenerIdentity.characterId,
        maxItems: AI_CONFIG.maxRecalledMemories,
        minConfidence: 0.2,
      },
      {
        day: world.clock.day,
        phase: world.clock.phase,
        tick: world.clock.tick,
      },
      speakerEmotion,
    );

    const eventFacts = collectKnownFacts(world, speakerIdentity.characterId);
    const memoryBeliefs = collectSpeakerBeliefsFromMemories(world, input.speakerEntityId);

    const knownFacts = dedupeFacts([...eventFacts, ...memoryBeliefs]).slice(0, AI_CONFIG.maxKnownFacts);
    const edge = relationshipBundle?.outgoing[input.listenerEntityId];

    return {
      character: {
        identity: {
          characterId: speakerIdentity.characterId,
          name: speakerIdentity.name,
          role: speakerIdentity.role,
          age: speakerIdentity.age,
        },
        personality: {
          attachment: speakerPersonality.attachment,
          openness: speakerPersonality.ocean.openness,
          conscientiousness: speakerPersonality.ocean.conscientiousness,
          extraversion: speakerPersonality.ocean.extraversion,
          agreeableness: speakerPersonality.ocean.agreeableness,
          neuroticism: speakerPersonality.ocean.neuroticism,
          primaryLoveLanguage: speakerPersonality.primaryLoveLanguage,
        },
        mood: {
          moodLabel: speakerEmotion.moodLabel,
          valence: speakerEmotion.valence,
          arousal: speakerEmotion.arousal,
          stress: speakerEmotion.stress,
        },
        voiceProfile: deriveVoiceProfile(speakerPersonality),
      },
      recalledMemories,
      knownFacts,
      relationshipToListener: edge
        ? {
            trust: edge.metrics.trust,
            love: edge.metrics.love,
            attraction: edge.metrics.attraction,
            state: edge.state,
          }
        : null,
      listener: {
        characterId: listenerIdentity.characterId,
        name: listenerIdentity.name,
        role: listenerIdentity.role,
        age: listenerIdentity.age,
      },
      location: {
        id: roomId,
        name: locationDef?.name ?? roomId,
        privacy: locationDef?.privacy ?? 'public',
      },
      conversationTopic: input.conversationTopic ?? 'what is happening between us',
      prohibitedClaims: collectProhibitedClaims(world, speakerIdentity.characterId),
      scenarioTone: 'premium indie drama — intimate, restrained, emotionally honest',
      promptVersion: PROMPT_VERSION,
    };
  }
}

export const contextAssembler = new ContextAssembler();

function dedupeFacts<T extends { id: string; content: string }>(facts: T[]): T[] {
  const seen = new Set<string>();
  const result: T[] = [];

  for (const fact of facts) {
    const key = `${fact.id}:${fact.content}`;
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    result.push(fact);
  }

  return result;
}
