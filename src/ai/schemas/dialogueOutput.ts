import { z } from 'zod';

export const DialogueOutputSchema = z.object({
  line: z.string().min(1).max(500),
  nonVerbal: z.string().max(100).optional(),
  deceptiveIntent: z.boolean().optional(),
});

export type DialogueOutput = z.infer<typeof DialogueOutputSchema>;

export const MemorySummaryOutputSchema = z.object({
  summary: z.string().min(1).max(300),
});

export type MemorySummaryOutput = z.infer<typeof MemorySummaryOutputSchema>;
