import type { LLMRequest, LLMResponse } from '@/ai/types';
import type { LLMProvider } from './types';

export class OpenAIProvider implements LLMProvider {
  readonly id = 'openai';

  constructor(
    private readonly apiKey: string,
    private readonly baseUrl = 'https://api.openai.com/v1',
  ) {}

  async complete<T>(request: LLMRequest): Promise<LLMResponse<T>> {
    if (!this.apiKey) {
      throw new Error('OpenAI API key is not configured.');
    }

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: request.model,
        messages: request.messages,
        temperature: request.temperature,
        max_tokens: request.maxTokens,
        response_format: { type: 'json_object' },
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI request failed: ${String(response.status)}`);
    }

    const payload = (await response.json()) as {
      choices: Array<{ message: { content: string } }>;
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };

    const content = payload.choices[0]?.message.content ?? '{}';
    const data = JSON.parse(content) as T;

    return {
      data,
      usage: {
        tokensIn: payload.usage?.prompt_tokens ?? 0,
        tokensOut: payload.usage?.completion_tokens ?? 0,
      },
      model: request.model,
      providerId: this.id,
    };
  }
}

export function createOpenAIProviderFromEnv(): OpenAIProvider | null {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new OpenAIProvider(apiKey);
}
