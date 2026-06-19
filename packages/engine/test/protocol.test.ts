import { describe, it, expect } from 'vitest';
import type { Question } from '@copilotforce/content';
import {
  createRoom,
  addPlayer,
  startGame,
  submitAnswer,
  reveal,
  clientView,
} from '../src/index';

const Q: Question[] = [
  {
    id: 1,
    domain: 'features',
    question: 'q1',
    answers: ['a', 'b', 'c', 'd'],
    correct: 0,
    explanation: 'because a',
  },
];

function started() {
  let s = createRoom({ code: 'R', hostId: 'h', questions: Q });
  s = addPlayer(s, 'p0', 'Ann');
  return startGame(s, 0);
}

describe('clientView (anti-cheat projection)', () => {
  it('hides correct answer and explanation during the question phase', () => {
    const view = clientView(started());
    expect(view.question?.correct).toBeUndefined();
    expect(view.question?.explanation).toBeUndefined();
    expect(view.question?.answers).toHaveLength(4);
  });

  it('exposes the correct answer once revealed', () => {
    let s = started();
    s = submitAnswer(s, 'p0', 0, 0);
    s = reveal(s);
    const view = clientView(s);
    expect(view.question?.correct).toBe(0);
    expect(view.question?.explanation).toBe('because a');
  });

  it('does not leak other players correctness before reveal', () => {
    let s = started();
    s = submitAnswer(s, 'p0', 0, 0);
    const view = clientView(s);
    const p = view.players.find((x) => x.id === 'p0');
    expect(p?.answered).toBe(true); // host can see they answered
    expect(p?.lastCorrect).toBeNull(); // but not whether it was right
  });

  it('publishes a question deadline only during the question phase', () => {
    const playing = clientView(started());
    expect(playing.questionEndsAt).not.toBeNull();
    const revealed = clientView(reveal(started()));
    expect(revealed.questionEndsAt).toBeNull();
  });
});
