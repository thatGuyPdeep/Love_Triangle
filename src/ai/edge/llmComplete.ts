import type { LLMRequest, LLMResponse } from '@/ai/types';
import type { LLMProvider } from '@/ai/providers';
import { mockProvider } from '@/ai/providers';

export interface EdgeLLMCompleteRequest {
  callSite: string;
  model: string;
  messages: LLMRequest['messages'];
  metadata?: LLMRequest['metadata'];
  temperature?: number;
  maxTokens?: number;
}

export interface EdgeLLMCompleteResponse<T = unknown> {
  data: T;
  usage: LLMResponse<T>['usage'];
  model: string;
  providerId: string;
}

/**
 * Local stand-in for the Supabase `llm-complete` edge function (M8 stub).
 */
export async function llmComplete<T>(
  request: EdgeLLMCompleteRequest,
  provider: LLMProvider = mockProvider,
): Promise<EdgeLLMCompleteResponse<T>> {
  const response = await provider.complete<T>({
    model: request.model,
    messages: request.messages,
    temperature: request.temperature ?? 0.7,
    maxTokens: request.maxTokens ?? 180,
    metadata: {
      callSite: request.callSite,
      ...request.metadata,
    },
  });

  return {
    data: response.data,
    usage: response.usage,
    model: response.model,
    providerId: response.providerId,
  };
}
