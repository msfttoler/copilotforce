import type { Domain, Question } from '@copilotforce/content';
import type { DomainResult, PlayerState, PlayerSummary, RoomState, ScoreConfig } from './types';
import { answerScore, DEFAULT_SCORING } from './scoring';

export interface CreateRoomOptions {
  code: string;
  hostId: string;
  questions: Question[];
  config?: Partial<ScoreConfig>;
}

/** Create a fresh room in the lobby phase. Pure. */
export function createRoom(opts: CreateRoomOptions): RoomState {
  return {
    code: opts.code,
    hostId: opts.hostId,
    phase: 'lobby',
    questions: opts.questions,
    current: 0,
    questionStartedAt: null,
    players: {},
    config: { ...DEFAULT_SCORING, ...opts.config },
  };
}

function freshPlayer(id: string, name: string): PlayerState {
  return {
    id,
    name,
    score: 0,
    streak: 0,
    answeredFor: -1,
    lastAnswer: null,
    lastCorrect: null,
    history: [],
  };
}

/** Add (or rename) a player. Joining is only allowed in the lobby. */
export function addPlayer(state: RoomState, id: string, name: string): RoomState {
  if (state.phase !== 'lobby') return state;
  const existing = state.players[id];
  const player = existing ? { ...existing, name } : freshPlayer(id, name);
  return { ...state, players: { ...state.players, [id]: player } };
}

export function removePlayer(state: RoomState, id: string): RoomState {
  if (!state.players[id]) return state;
  const players = { ...state.players };
  delete players[id];
  return { ...state, players };
}

/** Move from lobby into the first question. */
export function startGame(state: RoomState, now: number): RoomState {
  if (state.phase !== 'lobby' || state.questions.length === 0) return state;
  return { ...state, phase: 'question', current: 0, questionStartedAt: now };
}

export function currentQuestion(state: RoomState): Question | null {
  return state.questions[state.current] ?? null;
}

export function isLastQuestion(state: RoomState): boolean {
  return state.current >= state.questions.length - 1;
}

/** Milliseconds left on the current question (0 outside the question phase). */
export function msRemaining(state: RoomState, now: number): number {
  if (state.phase !== 'question' || state.questionStartedAt === null) return 0;
  return Math.max(0, state.config.questionMs - (now - state.questionStartedAt));
}

/**
 * Record a player's answer to the current question. Idempotent: a second
 * submission for the same question is ignored. Awards speed-weighted points.
 */
export function submitAnswer(
  state: RoomState,
  playerId: string,
  answer: number | null,
  now: number,
): RoomState {
  if (state.phase !== 'question') return state;
  const player = state.players[playerId];
  const question = currentQuestion(state);
  if (!player || !question) return state;
  if (player.answeredFor === state.current) return state; // already answered

  const isCorrect = answer !== null && answer === question.correct;
  const points = answerScore(isCorrect, msRemaining(state, now), state.config);
  const updated: PlayerState = {
    ...player,
    score: player.score + points,
    streak: isCorrect ? player.streak + 1 : 0,
    answeredFor: state.current,
    lastAnswer: answer,
    lastCorrect: isCorrect,
    history: [
      ...player.history,
      { questionId: question.id, domain: question.domain, answer, correct: isCorrect, points },
    ],
  };
  return { ...state, players: { ...state.players, [playerId]: updated } };
}

/** True once every player has answered the current question. */
export function allAnswered(state: RoomState): boolean {
  const players = Object.values(state.players);
  if (players.length === 0) return false;
  return players.every((p) => p.answeredFor === state.current);
}

/** Lock the current question and reveal the correct answer. */
export function reveal(state: RoomState): RoomState {
  if (state.phase !== 'question') return state;
  return { ...state, phase: 'reveal' };
}

/** Advance to the next question, or end the game if none remain. */
export function nextQuestion(state: RoomState, now: number): RoomState {
  if (state.phase === 'ended' || state.phase === 'lobby') return state;
  if (isLastQuestion(state)) {
    return { ...state, phase: 'ended', questionStartedAt: null };
  }
  const players = Object.fromEntries(
    Object.entries(state.players).map(([id, p]) => [
      id,
      { ...p, lastAnswer: null, lastCorrect: null },
    ]),
  );
  return {
    ...state,
    phase: 'question',
    current: state.current + 1,
    questionStartedAt: now,
    players,
  };
}

/** Players ranked by score (desc), each tagged with a 1-based rank. */
export function leaderboard(state: RoomState): PlayerSummary[] {
  return Object.values(state.players)
    .slice()
    .sort((a, b) => b.score - a.score)
    .map((p, i) => ({ ...p, rank: i + 1 }));
}

/** Per-domain correct/total for a single player, computed from history. */
export function domainBreakdown(player: PlayerState): Record<Domain, DomainResult> {
  const out = {} as Record<Domain, DomainResult>;
  for (const rec of player.history) {
    const cur = out[rec.domain] ?? { correct: 0, total: 0 };
    out[rec.domain] = { correct: cur.correct + (rec.correct ? 1 : 0), total: cur.total + 1 };
  }
  return out;
}
