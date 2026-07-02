import { PROMPT_VERSION } from '@/ai/config';
import type { DialogueContextBundle, LLMMessage } from '@/ai/types';

export function buildDialoguePrompt(bundle: DialogueContextBundle): LLMMessage[] {
  const memoryLines = bundle.recalledMemories
    .map((item) => `- ${item.memory.summary} (confidence ${item.memory.confidence.toFixed(2)})`)
    .join('\n');

  const factLines = bundle.knownFacts
    .map(
      (fact) =>
        `- ${fact.content} (confidence ${fact.confidence.toFixed(2)}, via ${fact.provenance.channel})`,
    )
    .join('\n');

  const prohibitedLines = bundle.prohibitedClaims.map((claim) => `- ${claim}`).join('\n');

  const relationship = bundle.relationshipToListener
    ? `trust ${String(bundle.relationshipToListener.trust)}, love ${String(bundle.relationshipToListener.love)}, state ${bundle.relationshipToListener.state}`
    : 'no established relationship edge';

  const system = [
    `You are ${bundle.character.identity.name}, a ${bundle.character.identity.role} in a social simulation.`,
    `Prompt version: ${PROMPT_VERSION}.`,
    'Write ONE in-character spoken line as JSON: { "line", "nonVerbal?", "deceptiveIntent?" }.',
    'Use only beliefs and memories provided — never invent facts.',
    'Do not mention secrets or events you have not learned.',
    `Scenario tone: ${bundle.scenarioTone}.`,
    `Voice: ${bundle.character.voiceProfile.vocabularyLevel} vocabulary, ${bundle.character.voiceProfile.sentenceLength} sentences.`,
    bundle.character.voiceProfile.sampleLines.length > 0
      ? `Sample lines: ${bundle.character.voiceProfile.sampleLines.join(' | ')}`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  const user = [
    `Location: ${bundle.location.name} (${bundle.location.privacy})`,
    `Speaking to: ${bundle.listener.name}`,
    `Topic: ${bundle.conversationTopic}`,
    `Mood: ${bundle.character.mood.moodLabel} (valence ${bundle.character.mood.valence.toFixed(2)})`,
    `Relationship to listener: ${relationship}`,
    memoryLines ? `Recalled memories:\n${memoryLines}` : 'Recalled memories: none',
    factLines ? `Known facts (beliefs only):\n${factLines}` : 'Known facts: none',
    prohibitedLines
      ? `Do NOT claim or reference:\n${prohibitedLines}`
      : 'No explicit prohibited claims.',
    'Respond with JSON only.',
  ].join('\n\n');

  return [
    { role: 'system', content: system },
    { role: 'user', content: user },
  ];
}
