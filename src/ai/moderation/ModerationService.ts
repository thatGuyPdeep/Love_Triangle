import type { ModerationResult } from '@/ai/types';

const BLOCKED_PATTERNS = [
  /\b(kill yourself|kys)\b/i,
  /\b(racial slur)\b/i,
];

export class ModerationService {
  moderate(text: string): ModerationResult {
    for (const pattern of BLOCKED_PATTERNS) {
      if (pattern.test(text)) {
        return {
          passed: false,
          category: 'harassment',
          reason: 'Blocked by moderation policy.',
        };
      }
    }

    return { passed: true };
  }
}

export const moderationService = new ModerationService();
