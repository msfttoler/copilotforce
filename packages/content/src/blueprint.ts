import type { Domain } from './types';

export interface DomainInfo {
  /** Human-readable exam-domain label. */
  label: string;
  /** Official GH-300 weighting range, e.g. "25-30%". */
  examRange: string;
  /** Sampling weight used to build a balanced round (sums to ~1 across domains). */
  weight: number;
}

/**
 * GH-300 exam blueprint. Weights approximate the midpoint of each official
 * domain range so that generated rounds mirror the real exam distribution.
 */
export const BLUEPRINT: Record<Domain, DomainInfo> = {
  features: { label: 'Use GitHub Copilot features', examRange: '25-30%', weight: 0.3 },
  responsible: { label: 'Use GitHub Copilot responsibly', examRange: '15-20%', weight: 0.18 },
  architecture: { label: 'Copilot data & architecture', examRange: '10-15%', weight: 0.12 },
  engineering: { label: 'Prompt engineering & context', examRange: '10-15%', weight: 0.13 },
  productivity: { label: 'Developer productivity', examRange: '10-15%', weight: 0.13 },
  safeguards: { label: 'Privacy, exclusions & safeguards', examRange: '10-15%', weight: 0.14 },
};
