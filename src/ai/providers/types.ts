import type { LLMRequest, LLMResponse } from '@/ai/types';

export interface LLMProvider {
  readonly id: string;
  complete<T>(request: LLMRequest): Promise<LLMResponse<T>>;
}
