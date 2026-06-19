import type { ScoreConfig } from './types';

export const DEFAULT_SCORING: ScoreConfig = {
  questionMs: 20000,
  pointsBase: 100,
  pointsSpeedMax: 100,
};

/** Points awarded for speed, scaled linearly with the fraction of time left. */
export function speedBonus(msRemaining: number, cfg: ScoreConfig): number {
  const frac = Math.max(0, Math.min(1, msRemaining / cfg.questionMs));
  return Math.round(cfg.pointsSpeedMax * frac);
}

/** Total points for an answer: base + speed bonus when correct, else 0. */
export function answerScore(isCorrect: boolean, msRemaining: number, cfg: ScoreConfig): number {
  return isCorrect ? cfg.pointsBase + speedBonus(msRemaining, cfg) : 0;
}
