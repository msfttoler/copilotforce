import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { sampleQuestions, QUIZ_LENGTH_OPTIONS } from '@copilotforce/content';
import {
  createRoom,
  addPlayer,
  startGame,
  submitAnswer,
  reveal,
  nextQuestion,
  currentQuestion,
  isLastQuestion,
  msRemaining,
  domainBreakdown,
  type RoomState,
} from '@copilotforce/engine';
import Arena from './arena/Arena';
import './App.css';

const ANSWER_COLORS = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#ffa07a'];
const SOLO_ID = 'you';

type Screen = 'mode' | 'solo-setup' | 'solo-game' | 'solo-results' | 'host' | 'join';

function readJoinCode(): string {
  if (typeof window === 'undefined') return '';
  const code = new URLSearchParams(window.location.search).get('join');
  return code ? code.toUpperCase() : '';
}

export default function App() {
  const [initialJoin] = useState(readJoinCode);
  const [screen, setScreen] = useState<Screen>(initialJoin ? 'join' : 'mode');
  const [selectedQuizLength, setSelectedQuizLength] = useState<number>(15);
  const [examMode, setExamMode] = useState(false);

  // Solo mode (engine-backed, single local player)
  const [room, setRoom] = useState<RoomState | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const beginSolo = (length: number, exam: boolean) => {
    setExamMode(exam);
    const questions = sampleQuestions(length);
    let r = createRoom({ code: 'SOLO', hostId: SOLO_ID, questions });
    r = addPlayer(r, SOLO_ID, 'You');
    r = startGame(r, Date.now());
    setRoom(r);
    setNowMs(Date.now());
    setScreen('solo-game');
  };

  const startSolo = () => beginSolo(selectedQuizLength, false);
  const startExam = () => beginSolo(Math.min(60, QUIZ_LENGTH_OPTIONS[QUIZ_LENGTH_OPTIONS.length - 1]), true);

  const answerSolo = (idx: number | null) => {
    if (!room || room.phase !== 'question') return;
    if (room.players[SOLO_ID]?.answeredFor === room.current) return;
    setRoom(reveal(submitAnswer(room, SOLO_ID, idx, Date.now())));
  };

  const nextSolo = () => {
    if (!room) return;
    const r = nextQuestion(room, Date.now());
    setRoom(r);
    setNowMs(Date.now());
    if (r.phase === 'ended') setScreen('solo-results');
  };

  // Drive the countdown display and lock the question when time expires.
  useEffect(() => {
    if (screen !== 'solo-game' || !room || room.phase !== 'question') return;
    const id = setInterval(() => {
      const now = Date.now();
      setNowMs(now);
      if (msRemaining(room, now) <= 0) answerSolo(null);
    }, 200);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, room?.phase, room?.current]);

  const handleRestart = () => {
    setRoom(null);
    setScreen('mode');
    if (typeof window !== 'undefined' && window.location.search) {
      window.history.replaceState(null, '', window.location.pathname);
    }
  };

  // ── Mode selection ──────────────────────────
  if (screen === 'mode') {
    return (
      <div className="container start">
        <div className="splash">
          <div className="logo">⚡</div>
          <h1>CopilotForce</h1>
          <h2>GH-300 Quiz Arena</h2>

          <div className="mode-selector">
            <button className="mode-button solo-mode" onClick={() => setScreen('solo-setup')}>
              <span className="mode-icon">🎮</span>
              <span className="mode-title">Solo</span>
              <span className="mode-desc">Train alone</span>
            </button>

            <button className="mode-button multi-mode" onClick={() => setScreen('host')}>
              <span className="mode-icon">🎙️</span>
              <span className="mode-title">Host</span>
              <span className="mode-desc">Run the arena</span>
            </button>

            <button className="mode-button join-mode" onClick={() => setScreen('join')}>
              <span className="mode-icon">⚡</span>
              <span className="mode-title">Battle</span>
              <span className="mode-desc">Join the fight</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Solo setup ──────────────────────────────
  if (screen === 'solo-setup') {
    return (
      <div className="container start">
        <div className="splash">
          <div className="logo">🎮</div>
          <h1>Solo Training</h1>
          <p className="subtitle">Pick your battle length</p>

          <div className="length-picker">
            {QUIZ_LENGTH_OPTIONS.map((n) => (
              <button
                key={n}
                className={`length-option ${selectedQuizLength === n ? 'active' : ''}`}
                onClick={() => setSelectedQuizLength(n)}
              >
                {n}
              </button>
            ))}
          </div>

          <Button onClick={startSolo} className="start-button" size="lg">
            Start Training
          </Button>
          <button onClick={startExam} className="exam-launch">
            🎓 Full Mock Exam · 60 questions · pass ≥ 70%
          </button>
          <Button onClick={handleRestart} variant="outline" className="back-button">
            Back
          </Button>
        </div>
      </div>
    );
  }

  // ── Solo game ───────────────────────────────
  if (screen === 'solo-game') {
    if (!room) return null;
    const q = currentQuestion(room);
    if (!q) return null;
    const me = room.players[SOLO_ID];
    const total = room.questions.length;
    const locked = room.phase !== 'question';
    const remaining = msRemaining(room, nowMs);
    const secsLeft = Math.max(0, Math.ceil(remaining / 1000));
    const pct = Math.max(0, Math.min(100, (remaining / room.config.questionMs) * 100));
    const myAnswer = me?.lastAnswer ?? null;
    const lastRec = me?.history[me.history.length - 1];
    const gained = lastRec && lastRec.questionId === q.id ? lastRec.points : 0;

    return (
      <div className="container player-game-screen">
        <div className="player-header">
          <span>Q {room.current + 1}/{total}</span>
          <span className={`timer-badge ${secsLeft <= 5 ? 'low' : ''}`}>⏱ {secsLeft}s</span>
          <span className="score-badge">{me?.score ?? 0}</span>
        </div>

        <div className="timer-bar"><div className="timer-fill" style={{ width: `${pct}%` }} /></div>

        <h2 className="question-text">{q.question}</h2>

        <div className="answers-grid">
          {q.answers.map((answer, idx) => (
            <button
              key={idx}
              onClick={() => answerSolo(idx)}
              disabled={locked}
              className={`answer-btn answer-${idx} ${myAnswer === idx ? 'selected' : ''} ${
                locked && idx === q.correct ? 'correct' : ''
              } ${locked && myAnswer === idx && idx !== q.correct ? 'incorrect' : ''}`}
              style={{ '--answer-color': ANSWER_COLORS[idx] } as React.CSSProperties}
            >
              <span className="letter">{String.fromCharCode(65 + idx)}</span>
              <span className="text">{answer}</span>
            </button>
          ))}
        </div>

        {locked && (
          <div className="feedback-popup">
            {myAnswer === q.correct ? (
              <>
                <span className="emoji">✅</span>
                <p>Force acquired! +{gained}</p>
              </>
            ) : (
              <>
                <span className="emoji">❌</span>
                <p>Answer: {q.answers[q.correct]}</p>
              </>
            )}
            {q.explanation && <p className="explain">{q.explanation}</p>}
            <Button onClick={nextSolo} className="start-button">
              {isLastQuestion(room) ? 'See Results' : 'Next ⚡'}
            </Button>
          </div>
        )}
      </div>
    );
  }

  // ── Solo results ────────────────────────────
  if (screen === 'solo-results') {
    if (!room) return null;
    const me = room.players[SOLO_ID];
    const total = room.questions.length || 1;
    const correct = me ? me.history.filter((h) => h.correct).length : 0;
    const pct = Math.round((correct / total) * 100);
    const bd: Record<string, { correct: number; total: number }> = me ? domainBreakdown(me) : {};
    const passed = pct >= 70;
    return (
      <div className="container results-screen">
        <h1>{examMode ? '🎓 Mock Exam Result' : '⚡ Training Complete'}</h1>

        {examMode && (
          <div className={`exam-verdict ${passed ? 'pass' : 'fail'}`}>
            {passed ? 'PASS' : 'FAIL'} <span>· passing ≥ 70%</span>
          </div>
        )}

        <div className="my-result">
          <p className="my-score">{me?.score ?? 0} pts</p>
          <p className="my-rank">{correct}/{room.questions.length} correct ({pct}%)</p>
        </div>

        <h3>Domain Breakdown</h3>
        <div className="simple-leaderboard">
          {Object.entries(bd).map(([dom, s]) => (
            <div key={dom} className="lb-entry">
              <span>{dom}</span>
              <span>{s.correct}/{s.total}</span>
            </div>
          ))}
        </div>

        <div className="results-actions">
          <Button onClick={() => beginSolo(room.questions.length, examMode)} variant="outline">↺ Retry</Button>
          <Button onClick={handleRestart} className="start-button">Home</Button>
        </div>
      </div>
    );
  }

  // ── Realtime multiplayer ────────────────────
  if (screen === 'host') return <Arena mode="host" onExit={handleRestart} />;
  if (screen === 'join') return <Arena mode="join" onExit={handleRestart} initialCode={initialJoin} />;

  return null;
}
