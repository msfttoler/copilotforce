import type { Domain } from '@copilotforce/content';
import type { Phase, RoomState } from './types';
import { currentQuestion, leaderboard } from './engine';

/** A question as seen by clients: `correct`/`explanation` appear only at reveal. */
export interface ClientQuestion {
  id: number;
  domain: Domain;
  question: string;
  answers: string[];
  correct?: number;
  explanation?: string;
}

export interface ClientPlayer {
  id: string;
  name: string;
  score: number;
  streak: number;
  /** Whether this player has answered the current question. */
  answered: boolean;
  /** Correctness is only exposed once the question is revealed. */
  lastCorrect: boolean | null;
  rank: number;
}

/** The full, sanitized snapshot broadcast to every client on each change. */
export interface ClientState {
  code: string;
  phase: Phase;
  current: number;
  total: number;
  hostId: string;
  question: ClientQuestion | null;
  /** Epoch ms when the current question's timer expires, or null. */
  questionEndsAt: number | null;
  players: ClientPlayer[];
}

export type ClientMessage =
  | { t: 'join'; name: string }
  | { t: 'setLength'; length: number }
  | { t: 'start' }
  | { t: 'answer'; index: number }
  | { t: 'next' };

export type ServerMessage = { t: 'state'; state: ClientState; youId: string };

/** Project authoritative {@link RoomState} into a cheat-safe client snapshot. */
export function clientView(state: RoomState): ClientState {
  const revealed = state.phase === 'reveal' || state.phase === 'ended';
  const q = currentQuestion(state);
  const question: ClientQuestion | null = q
    ? {
        id: q.id,
        domain: q.domain,
        question: q.question,
        answers: q.answers,
        ...(revealed ? { correct: q.correct, explanation: q.explanation } : {}),
      }
    : null;

  const players: ClientPlayer[] = leaderboard(state).map((p) => ({
    id: p.id,
    name: p.name,
    score: p.score,
    streak: p.streak,
    answered: p.answeredFor === state.current,
    lastCorrect: revealed ? p.lastCorrect : null,
    rank: p.rank,
  }));

  const questionEndsAt =
    state.phase === 'question' && state.questionStartedAt !== null
      ? state.questionStartedAt + state.config.questionMs
      : null;

  return {
    code: state.code,
    phase: state.phase,
    current: state.current,
    total: state.questions.length,
    hostId: state.hostId,
    question,
    questionEndsAt,
    players,
  };
}
