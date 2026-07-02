import { DialogueOutputSchema, type DialogueOutput } from '@/ai/schemas';

export class OutputValidator {
  validateDialogue(raw: unknown): DialogueOutput {
    return DialogueOutputSchema.parse(raw);
  }
}

export const outputValidator = new OutputValidator();
