import { CALL_SITES } from '@/ai/config';
import type { DialogueOutput } from '@/ai/schemas';
import type { LLMRequest, LLMResponse } from '@/ai/types';
import type { LLMProvider } from './types';

const FIXTURES: Record<string, DialogueOutput> = {
  emma: {
    line: "I didn't mean to make this awkward... I just need to know where we stand.",
    nonVerbal: 'glances away, then back',
    deceptiveIntent: false,
  },
  jake: {
    line: "Look, I'm fine. Everything's under control — I don't need a lecture.",
    nonVerbal: 'tight smile',
    deceptiveIntent: true,
  },
  liam: {
    line: 'Hey. You seem tense. Want to talk, or should I give you space?',
    nonVerbal: 'soft tone',
  },
  mia: {
    line: "Interesting how everyone's suddenly so interested in everyone else's business.",
    nonVerbal: 'arched brow',
  },
  default: {
    line: '...Can we talk about this for a second?',
    nonVerbal: 'hesitates',
  },
};

export class MockProvider implements LLMProvider {
  readonly id = 'mock';

  complete<T>(request: LLMRequest): Promise<LLMResponse<T>> {
    const characterId = request.metadata.characterId ?? 'default';
    const fixture = FIXTURES[characterId] ?? FIXTURES.default;

    if (request.metadata.callSite === CALL_SITES.dialogue) {
      return Promise.resolve({
        data: fixture as T,
        usage: { tokensIn: 420, tokensOut: 48 },
        model: request.model,
        providerId: this.id,
      });
    }

    return Promise.resolve({
      data: { summary: 'Something happened that stayed with me.' } as T,
      usage: { tokensIn: 200, tokensOut: 24 },
      model: request.model,
      providerId: this.id,
    });
  }
}

export const mockProvider = new MockProvider();
