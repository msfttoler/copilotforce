/**
 * Content types for CopilotForce.
 *
 * A {@link Domain} is one of the six GH-300 exam areas. A {@link Question} is a
 * single multiple-choice item tagged with the domain it assesses.
 */

export const DOMAINS = [
  'features',
  'responsible',
  'architecture',
  'engineering',
  'productivity',
  'safeguards',
] as const;

export type Domain = (typeof DOMAINS)[number];

export interface Question {
  /** Stable, unique identifier. */
  id: number;
  /** Exam domain this question assesses. */
  domain: Domain;
  /** The prompt shown to the player. */
  question: string;
  /** Exactly four answer options. */
  answers: string[];
  /** Index (0-3) of the correct answer within {@link answers}. */
  correct: number;
  /** Optional one-line teaching note shown after answering. */
  explanation?: string;
  /** Optional documentation link backing the explanation. */
  reference?: string;
}
