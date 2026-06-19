import type { Domain, Question } from '@copilotforce/content';

export type Phase = 'lobby' | 'question' | 'reveal' | 'ended';

export interface AnswerRecord {
  questionId: number;
  domain: Domain;
  /** Option chosen, or null if the player ran out of time. */
  answer: number | null;
  correct: boolean;
  /** Points earned for this question. */
  points: number;
}

export interface PlayerState {
  id: string;
  name: string;
  score: number;
  streak: number;
  /** Index of the question this player most recently answered (-1 if none). */
  answeredFor: number;
  /** The option index they chose for the current question, or null. */
  lastAnswer: number | null;
  /** Whether their answer to the current question was correct. */
  lastCorrect: boolean | null;
  /** Full per-question history, enabling domain breakdowns and review. */
  history: AnswerRecord[];
}

export interface ScoreConfig {
  /** Time allotted per question, in milliseconds. */
  questionMs: number;
  /** Flat points for any correct answer. */
  pointsBase: number;
  /** Maximum additional points awarded for answering instantly. */
  pointsSpeedMax: number;
}

export interface RoomState {
  code: string;
  hostId: string;
  phase: Phase;
  questions: Question[];
  /** Index of the active question. */
  current: number;
  /** Epoch ms when the current question was shown; null outside `question`. */
  questionStartedAt: number | null;
  players: Record<string, PlayerState>;
  config: ScoreConfig;
}

export interface DomainResult {
  correct: number;
  total: number;
}

export interface PlayerSummary extends PlayerState {
  rank: number;
}
