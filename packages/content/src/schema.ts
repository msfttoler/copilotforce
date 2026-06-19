import { z } from 'zod';
import { DOMAINS } from './types';

/**
 * Runtime schema for a single question. Guards against malformed content
 * (e.g. wrong number of answers, out-of-range correct index, duplicate ids).
 */
export const questionSchema = z
  .object({
    id: z.number().int().nonnegative(),
    domain: z.enum(DOMAINS),
    question: z.string().min(1),
    answers: z.array(z.string().min(1)).length(4),
    correct: z.number().int().min(0).max(3),
    explanation: z.string().min(1).optional(),
    reference: z.string().url().optional(),
  })
  .strict();

export const bankSchema = questionSchema.array().superRefine((bank, ctx) => {
  const seen = new Set<number>();
  for (const q of bank) {
    if (seen.has(q.id)) {
      ctx.addIssue({ code: 'custom', message: `Duplicate question id: ${q.id}` });
    }
    seen.add(q.id);
  }
});

/** Parse + validate a bank, throwing a descriptive error on the first problem. */
export function validateBank(bank: unknown) {
  return bankSchema.parse(bank);
}
