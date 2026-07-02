import { AI_CONFIG, CALL_SITES } from '@/ai/config';
import { contextAssembler } from '@/ai/context';
import { buildDialoguePrompt } from '@/ai/prompts';
import type { DialogueOutput } from '@/ai/schemas';
import type { DialogueGenerationResult } from '@/ai/types';
import { moderationService } from '@/ai/moderation';
import type { LLMProvider } from '@/ai/providers';
import { mockProvider } from '@/ai/providers';
import { claimScanner, outputValidator } from '@/ai/validation';
import type { World } from '@/core/world';

const FALLBACK_LINE = "I... I don't know what to say right now.";

export class DialogueGenerator {
  constructor(private readonly provider: LLMProvider = mockProvider) {}

  async generateLine(
    world: World,
    speakerEntityId: string,
    listenerEntityId: string,
    conversationTopic?: string,
  ): Promise<DialogueGenerationResult> {
    const bundle = contextAssembler.assemble(world, {
      speakerEntityId,
      listenerEntityId,
      conversationTopic,
    });

    const messages = buildDialoguePrompt(bundle);

    try {
      const response = await this.provider.complete<DialogueOutput>({
        model: AI_CONFIG.defaultModel,
        messages,
        temperature: AI_CONFIG.dialogueTemperature,
        maxTokens: AI_CONFIG.dialogueMaxTokens,
        metadata: {
          callSite: CALL_SITES.dialogue,
          characterId: bundle.character.identity.characterId,
          scenarioId: world.scenarioId,
        },
      });

      const validated = outputValidator.validateDialogue(response.data);
      const moderation = moderationService.moderate(validated.line);
      if (!moderation.passed) {
        return this.fallback(this.provider.id);
      }

      const scan = claimScanner.scan(
        validated.line,
        bundle.knownFacts,
        bundle.prohibitedClaims,
      );

      if (!scan.ok) {
        return this.fallback(this.provider.id);
      }

      return {
        line: validated.line,
        nonVerbal: validated.nonVerbal,
        deceptiveIntent: validated.deceptiveIntent,
        providerId: response.providerId,
        usedFallback: false,
      };
    } catch {
      return this.fallback(this.provider.id);
    }
  }

  private fallback(providerId: string): DialogueGenerationResult {
    return {
      line: FALLBACK_LINE,
      providerId,
      usedFallback: true,
    };
  }
}

export const dialogueGenerator = new DialogueGenerator();

export async function generateMockDialogueLine(
  world: World,
  speakerCharacterId: string,
  listenerCharacterId: string,
  topic?: string,
): Promise<DialogueGenerationResult & { speakerName: string; listenerName: string }> {
  const speakerEntityId = resolveEntityId(world, speakerCharacterId);
  const listenerEntityId = resolveEntityId(world, listenerCharacterId);

  if (!speakerEntityId || !listenerEntityId) {
    throw new Error('Speaker or listener not found in world.');
  }

  const speakerName = world.components.identity.get(speakerEntityId)?.name ?? speakerCharacterId;
  const listenerName = world.components.identity.get(listenerEntityId)?.name ?? listenerCharacterId;

  const result = await dialogueGenerator.generateLine(
    world,
    speakerEntityId,
    listenerEntityId,
    topic,
  );

  return { ...result, speakerName, listenerName };
}

function resolveEntityId(world: World, characterId: string): string | undefined {
  for (const [entityId, identity] of world.components.identity.query()) {
    if (identity.characterId === characterId) {
      return entityId;
    }
  }
  return undefined;
}
