import React, { useEffect, useMemo, useState } from 'react';
import * as QRCode from 'qrcode';
import { Button } from '@/components/ui/button';
import { QUIZ_LENGTH_OPTIONS } from '@copilotforce/content';
import { useRoom } from './useRoom';

const ANSWER_COLORS = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#ffa07a'];

function makeCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
  return code;
}

interface ArenaProps {
  mode: 'host' | 'join';
  onExit: () => void;
  initialCode?: string;
}

export default function Arena({ mode, onExit, initialCode }: ArenaProps) {
  const [name, setName] = useState('');
  const [codeInput, setCodeInput] = useState((initialCode ?? '').toUpperCase());
  const [joined, setJoined] = useState(false);
  const [hostCode] = useState(() => (mode === 'host' ? makeCode() : ''));
  const [length, setLength] = useState(15);
  const [pick, setPick] = useState<{ q: number; idx: number | null }>({ q: -1, idx: null });

  const activeCode = mode === 'host' ? hostCode : joined ? codeInput.toUpperCase() : null;
  const { view, youId, connected, send } = useRoom(activeCode, mode === 'join' ? name : undefined);

  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, []);

  const joinUrl = useMemo(() => {
    if (mode !== 'host' || typeof window === 'undefined') return '';
    const u = new URL(window.location.href);
    u.hash = '';
    u.search = `?join=${hostCode}`;
    return u.toString();
  }, [mode, hostCode]);

  const [qr, setQr] = useState('');
  useEffect(() => {
    if (mode === 'host' && joinUrl) {
      QRCode.toDataURL(joinUrl, { margin: 1, width: 220 })
        .then(setQr)
        .catch(() => setQr(''));
    }
  }, [mode, joinUrl]);

  // ── Join: pre-connect form ──────────────────
  if (mode === 'join' && !joined) {
    const ready = name.trim().length > 0 && codeInput.trim().length >= 4;
    return (
      <div className="container start">
        <div className="splash">
          <div className="logo">⚡</div>
          <h1>Join CopilotForce</h1>
          <p className="subtitle">Enter the arena from any browser</p>
          <div className="join-form">
            <div className="form-group">
              <label>Your Codename</label>
              <input
                type="text"
                placeholder="What's your handle?"
                value={name}
                maxLength={24}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && ready && setJoined(true)}
              />
            </div>
            <div className="form-group">
              <label>Arena Code</label>
              <input
                type="text"
                placeholder="e.g., FORCE7"
                value={codeInput}
                maxLength={6}
                onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === 'Enter' && ready && setJoined(true)}
              />
            </div>
            <Button onClick={() => setJoined(true)} disabled={!ready} className="start-button" size="lg">
              Enter Arena
            </Button>
            <Button onClick={onExit} variant="outline" className="back-button">
              Back
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ── Connecting ──────────────────────────────
  if (!view) {
    return (
      <div className="container player-waiting">
        <div className="waiting-content">
          <h1>{connected ? 'Syncing arena…' : 'Connecting…'}</h1>
          <div className="spinner"></div>
          <Button onClick={onExit} variant="outline" className="back-button">
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  const isHost = youId === view.hostId;
  const q = view.question;
  const me = view.players.find((p) => p.id === youId);
  const myPick = pick.q === view.current ? pick.idx : null;
  const secsLeft = view.questionEndsAt ? Math.max(0, Math.ceil((view.questionEndsAt - now) / 1000)) : 0;
  const answeredCount = view.players.filter((p) => p.answered).length;

  const exportCsv = () => {
    const rows = [
      ['Rank', 'Player', 'Score'].join(','),
      ...view.players.map((p) => [p.rank, JSON.stringify(p.name), p.score].join(',')),
    ].join('\n');
    const blob = new Blob([rows], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `copilotforce-${view.code}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  // ════════════ HOST VIEWS ════════════
  if (isHost) {
    if (view.phase === 'lobby') {
      return (
        <div className="container facilitator-setup">
          <div className="setup-content">
            <h1>
              Arena Code: <span className="game-code">{view.code}</span>
            </h1>
            <p className="code-instruction">Warriors join at the link below — any browser.</p>

            {qr && <img className="qr-img" src={qr} alt={`Join ${view.code}`} />}

            <div className="arena-link-section">
              <p className="link-label">Share this link:</p>
              <div className="arena-link-box">
                <code className="arena-link-text">{joinUrl}</code>
                <button
                  onClick={() => navigator.clipboard?.writeText(joinUrl)}
                  className="copy-button"
                  title="Copy arena link"
                >
                  📋 Copy
                </button>
              </div>
            </div>

            <p className="link-label">Battle length</p>
            <div className="length-picker">
              {QUIZ_LENGTH_OPTIONS.map((n) => (
                <button
                  key={n}
                  className={`length-option ${length === n ? 'active' : ''}`}
                  onClick={() => {
                    setLength(n);
                    send({ t: 'setLength', length: n });
                  }}
                >
                  {n}
                </button>
              ))}
            </div>

            <h3>Warriors Ready ({view.players.length})</h3>
            <div className="players-list-setup">
              {view.players.length === 0 ? (
                <p className="no-players">Waiting for warriors…</p>
              ) : (
                view.players.map((p) => (
                  <div key={p.id} className="player-item">
                    ⚡ {p.name}
                  </div>
                ))
              )}
            </div>

            <div className="setup-buttons">
              <Button
                onClick={() => send({ t: 'start' })}
                disabled={view.players.length === 0}
                className="start-button"
                size="lg"
              >
                Begin Battle ({view.players.length})
              </Button>
              <Button onClick={onExit} variant="outline">
                Cancel
              </Button>
            </div>
          </div>
        </div>
      );
    }

    if (view.phase === 'question' || view.phase === 'reveal') {
      const revealed = view.phase === 'reveal';
      return (
        <div className="container facilitator-game-playing">
          <div className="facilitator-header">
            <h2>
              Round {view.current + 1}/{view.total}
            </h2>
            <span className={`timer-badge ${secsLeft <= 5 ? 'low' : ''}`}>⏱ {secsLeft}s</span>
            <span className="player-count">
              ⚡ {answeredCount}/{view.players.length} answered
            </span>
          </div>

          <div className="facilitator-layout">
            <div className="question-display">
              <h1 className="question-text">{q?.question}</h1>
              <div className="answers-display">
                {q?.answers.map((answer, idx) => (
                  <div
                    key={idx}
                    className={`answer-display answer-${idx} ${
                      revealed && q.correct === idx ? 'correct' : ''
                    } ${revealed && q.correct !== undefined && q.correct !== idx ? 'dim' : ''}`}
                  >
                    <span className="letter">{String.fromCharCode(65 + idx)}</span>
                    <span className="text">{answer}</span>
                    {revealed && q.correct === idx && <span className="check correct">✓</span>}
                  </div>
                ))}
              </div>
            </div>

            <div className="facilitator-leaderboard">
              <h3>⚡ Force Scores</h3>
              <div className="scoreboard">
                {view.players.map((p) => (
                  <div key={p.id} className={`score-row ${p.answered ? 'answered' : 'waiting'}`}>
                    <span className="rank">#{p.rank}</span>
                    <span className="name">{p.name}</span>
                    <span className="score">{p.score}</span>
                    {revealed && p.lastCorrect !== null && (
                      <span className={`check ${p.lastCorrect ? 'correct' : 'wrong'}`}>
                        {p.lastCorrect ? '✓' : '✗'}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {revealed && (
                <Button onClick={() => send({ t: 'next' })} className="next-btn" size="lg">
                  {view.current === view.total - 1 ? 'Final Rankings' : 'Next Round'}
                </Button>
              )}
            </div>
          </div>
        </div>
      );
    }

    // host ended
    return (
      <div className="container results-screen">
        <h1>⚡ Force Rankings</h1>
        <div className="leaderboard">
          {view.players.map((p, i) => {
            const medals = ['🥇', '🥈', '🥉'];
            return (
              <div key={p.id} className={`leaderboard-row rank-${i + 1}`}>
                <span className="medal">{i < 3 ? medals[i] : '✨'}</span>
                <span className="rank">#{p.rank}</span>
                <span className="name">{p.name}</span>
                <span className="score">{p.score} pts</span>
              </div>
            );
          })}
        </div>
        <div className="results-actions">
          <Button onClick={exportCsv} variant="outline">
            📊 Export Results
          </Button>
          <Button onClick={onExit} className="start-button">
            New Arena
          </Button>
        </div>
      </div>
    );
  }

  // ════════════ PLAYER VIEWS ════════════
  if (view.phase === 'lobby') {
    return (
      <div className="container player-waiting">
        <div className="waiting-content">
          <h1>You're in, {me?.name ?? 'warrior'}!</h1>
          <p className="game-code-display">{view.code}</p>
          <p className="subtitle">Waiting for the host to begin…</p>
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  if (view.phase === 'question' || view.phase === 'reveal') {
    const revealed = view.phase === 'reveal';
    const locked = revealed || (me?.answered ?? false) || myPick !== null;
    const correct = q?.correct;

    return (
      <div className="container player-game-screen">
        <div className="player-header">
          <span>
            Q {view.current + 1}/{view.total}
          </span>
          <span className={`timer-badge ${secsLeft <= 5 ? 'low' : ''}`}>⏱ {secsLeft}s</span>
          <span className="score-badge">{me?.score ?? 0}</span>
        </div>

        <h2 className="question-text">{q?.question}</h2>

        <div className="answers-grid">
          {q?.answers.map((answer, idx) => (
            <button
              key={idx}
              onClick={() => {
                if (locked) return;
                setPick({ q: view.current, idx });
                send({ t: 'answer', index: idx });
              }}
              disabled={locked}
              className={`answer-btn answer-${idx} ${myPick === idx ? 'selected' : ''} ${
                revealed && correct === idx ? 'correct' : ''
              } ${revealed && myPick === idx && correct !== idx ? 'incorrect' : ''}`}
              style={{ '--answer-color': ANSWER_COLORS[idx] } as React.CSSProperties}
            >
              <span className="letter">{String.fromCharCode(65 + idx)}</span>
              <span className="text">{answer}</span>
            </button>
          ))}
        </div>

        {!revealed && (me?.answered || myPick !== null) && (
          <div className="feedback-popup">
            <span className="emoji">✅</span>
            <p>Locked in! Waiting for the arena…</p>
          </div>
        )}

        {revealed && (
          <div className="feedback-popup">
            {myPick !== null && myPick === correct ? (
              <>
                <span className="emoji">✅</span>
                <p>Force acquired!</p>
              </>
            ) : (
              <>
                <span className="emoji">❌</span>
                <p>Answer: {correct !== undefined ? q?.answers[correct] : '—'}</p>
              </>
            )}
            {q?.explanation && <p className="explain">{q.explanation}</p>}
            <p className="waiting">Next round incoming…</p>
          </div>
        )}
      </div>
    );
  }

  // player ended
  return (
    <div className="container player-results">
      <h1>⚡ Battle Complete!</h1>
      <div className="my-result">
        <p className="my-score">{me?.score ?? 0} pts</p>
        <p className="my-rank">You are Force #{me?.rank ?? '—'}</p>
      </div>
      <h3>Force Rankings</h3>
      <div className="simple-leaderboard">
        {view.players.slice(0, 5).map((p) => (
          <div key={p.id} className={`lb-entry ${p.id === youId ? 'me' : ''}`}>
            <span>
              #{p.rank} {p.name}
            </span>
            <span>{p.score} pts</span>
          </div>
        ))}
      </div>
      <div className="results-actions">
        <Button onClick={onExit} className="start-button">
          Home
        </Button>
      </div>
    </div>
  );
}
