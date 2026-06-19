import { describe, it, expect } from 'vitest';
import type { Question } from '@copilotforce/content';
import {
  createRoom,
  addPlayer,
  startGame,
  submitAnswer,
  reveal,
  nextQuestion,
  allAnswered,
  isLastQuestion,
  leaderboard,
  domainBreakdown,
  speedBonus,
  answerScore,
  DEFAULT_SCORING,
  type RoomState,
} from '../src/index';

const Q: Question[] = [
  { id: 1, domain: 'features', question: 'q1', answers: ['a', 'b', 'c', 'd'], correct: 0 },
  { id: 2, domain: 'responsible', question: 'q2', answers: ['a', 'b', 'c', 'd'], correct: 2 },
];

function lobbyWith(...names: string[]): RoomState {
  let s = createRoom({ code: 'TEST', hostId: 'host', questions: Q });
  names.forEach((n, i) => (s = addPlayer(s, `p${i}`, n)));
  return s;
}

describe('scoring', () => {
  it('gives base + full speed bonus for an instant correct answer', () => {
    expect(answerScore(true, DEFAULT_SCORING.questionMs, DEFAULT_SCORING)).toBe(
      DEFAULT_SCORING.pointsBase + DEFAULT_SCORING.pointsSpeedMax,
    );
  });

  it('gives zero for a wrong answer', () => {
    expect(answerScore(false, DEFAULT_SCORING.questionMs, DEFAULT_SCORING)).toBe(0);
  });

  it('decreases the speed bonus as time elapses', () => {
    const full = speedBonus(DEFAULT_SCORING.questionMs, DEFAULT_SCORING);
    const half = speedBonus(DEFAULT_SCORING.questionMs / 2, DEFAULT_SCORING);
    const none = speedBonus(0, DEFAULT_SCORING);
    expect(full).toBeGreaterThan(half);
    expect(half).toBeGreaterThan(none);
    expect(none).toBe(0);
  });
});

describe('room lifecycle', () => {
  it('starts in the lobby with no players', () => {
    const s = createRoom({ code: 'X', hostId: 'h', questions: Q });
    expect(s.phase).toBe('lobby');
    expect(Object.keys(s.players)).toHaveLength(0);
  });

  it('rejects joins once the game has started', () => {
    let s = startGame(lobbyWith('Ann'), 0);
    s = addPlayer(s, 'late', 'Late');
    expect(s.players.late).toBeUndefined();
  });

  it('transitions lobby -> question on start', () => {
    const s = startGame(lobbyWith('Ann'), 1000);
    expect(s.phase).toBe('question');
    expect(s.current).toBe(0);
    expect(s.questionStartedAt).toBe(1000);
  });
});

describe('answering', () => {
  it('awards points for a correct answer and tracks the streak', () => {
    let s = startGame(lobbyWith('Ann'), 0);
    s = submitAnswer(s, 'p0', 0, 0); // correct, instant
    expect(s.players.p0.score).toBe(200);
    expect(s.players.p0.streak).toBe(1);
    expect(s.players.p0.lastCorrect).toBe(true);
  });

  it('is idempotent per question', () => {
    let s = startGame(lobbyWith('Ann'), 0);
    s = submitAnswer(s, 'p0', 0, 0);
    s = submitAnswer(s, 'p0', 1, 0); // ignored
    expect(s.players.p0.score).toBe(200);
    expect(s.players.p0.history).toHaveLength(1);
  });

  it('resets the streak and awards nothing for a wrong answer', () => {
    let s = startGame(lobbyWith('Ann'), 0);
    s = submitAnswer(s, 'p0', 1, 0); // wrong
    expect(s.players.p0.score).toBe(0);
    expect(s.players.p0.streak).toBe(0);
    expect(s.players.p0.lastCorrect).toBe(false);
  });

  it('treats a timeout (null answer) as wrong', () => {
    let s = startGame(lobbyWith('Ann'), 0);
    s = submitAnswer(s, 'p0', null, DEFAULT_SCORING.questionMs);
    expect(s.players.p0.score).toBe(0);
    expect(s.players.p0.history[0].answer).toBeNull();
  });

  it('reports allAnswered only when every player has responded', () => {
    let s = startGame(lobbyWith('Ann', 'Bob'), 0);
    s = submitAnswer(s, 'p0', 0, 0);
    expect(allAnswered(s)).toBe(false);
    s = submitAnswer(s, 'p1', 0, 0);
    expect(allAnswered(s)).toBe(true);
  });
});

describe('progression', () => {
  it('advances to the next question and clears last-answer flags', () => {
    let s = startGame(lobbyWith('Ann'), 0);
    s = submitAnswer(s, 'p0', 0, 0);
    s = reveal(s);
    s = nextQuestion(s, 5000);
    expect(s.phase).toBe('question');
    expect(s.current).toBe(1);
    expect(s.players.p0.lastAnswer).toBeNull();
    expect(s.players.p0.score).toBe(200); // score preserved
  });

  it('ends the game after the final question', () => {
    let s = startGame(lobbyWith('Ann'), 0);
    expect(isLastQuestion(s)).toBe(false);
    s = nextQuestion(s, 1000); // -> q2 (last)
    expect(isLastQuestion(s)).toBe(true);
    s = nextQuestion(s, 2000); // -> ended
    expect(s.phase).toBe('ended');
  });
});

describe('results', () => {
  it('ranks players by score', () => {
    let s = startGame(lobbyWith('Ann', 'Bob'), 0);
    s = submitAnswer(s, 'p0', 1, 0); // Ann wrong
    s = submitAnswer(s, 'p1', 0, 0); // Bob correct
    const board = leaderboard(s);
    expect(board[0].name).toBe('Bob');
    expect(board[0].rank).toBe(1);
    expect(board[1].name).toBe('Ann');
  });

  it('builds a per-domain breakdown from history', () => {
    let s = startGame(lobbyWith('Ann'), 0);
    s = submitAnswer(s, 'p0', 0, 0); // features, correct
    s = nextQuestion(s, 1000);
    s = submitAnswer(s, 'p0', 0, 1000); // responsible, wrong (correct is 2)
    const bd = domainBreakdown(s.players.p0);
    expect(bd.features).toEqual({ correct: 1, total: 1 });
    expect(bd.responsible).toEqual({ correct: 0, total: 1 });
  });
});
