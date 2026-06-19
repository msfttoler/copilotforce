import type * as Party from 'partykit/server';
import { sampleQuestions } from '@copilotforce/content';
import {
  createRoom,
  addPlayer,
  removePlayer,
  startGame,
  submitAnswer,
  nextQuestion,
  reveal,
  allAnswered,
  msRemaining,
  clientView,
  type RoomState,
  type ClientMessage,
} from '@copilotforce/engine';

const DEFAULT_LENGTH = 15;

/**
 * One instance per room (Durable Object). Holds the authoritative game state
 * using the shared @copilotforce/engine. Clients only ever receive the
 * sanitized {@link clientView}, so correct answers never reach the wire early.
 */
export default class CopilotForceServer implements Party.Server {
  room: RoomState;
  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor(readonly party: Party.Room) {
    this.room = createRoom({
      code: party.id,
      hostId: '',
      questions: sampleQuestions(DEFAULT_LENGTH),
    });
  }

  private broadcast() {
    const view = clientView(this.room);
    for (const conn of this.party.getConnections()) {
      conn.send(JSON.stringify({ t: 'state', state: view, youId: conn.id }));
    }
  }

  onConnect(conn: Party.Connection) {
    // The first client to connect (the person who pressed "Host") runs the arena.
    if (!this.room.hostId) this.room = { ...this.room, hostId: conn.id };
    conn.send(JSON.stringify({ t: 'state', state: clientView(this.room), youId: conn.id }));
  }

  onClose(conn: Party.Connection) {
    this.room = removePlayer(this.room, conn.id);
    if (this.room.hostId === conn.id) {
      const next = Object.keys(this.room.players)[0] ?? '';
      this.room = { ...this.room, hostId: next };
    }
    this.broadcast();
  }

  private scheduleReveal() {
    if (this.timer) clearTimeout(this.timer);
    const ms = msRemaining(this.room, Date.now());
    this.timer = setTimeout(() => this.doReveal(), ms + 50);
  }

  private doReveal() {
    if (this.room.phase !== 'question') return;
    const now = Date.now();
    for (const id of Object.keys(this.room.players)) {
      if (this.room.players[id].answeredFor !== this.room.current) {
        this.room = submitAnswer(this.room, id, null, now);
      }
    }
    this.room = reveal(this.room);
    this.broadcast();
  }

  onMessage(raw: string, sender: Party.Connection) {
    let msg: ClientMessage;
    try {
      msg = JSON.parse(raw) as ClientMessage;
    } catch {
      return;
    }
    const isHost = this.room.hostId === '' || this.room.hostId === sender.id;

    switch (msg.t) {
      case 'join': {
        const name = String(msg.name || 'Warrior').slice(0, 24);
        this.room = addPlayer(this.room, sender.id, name);
        break;
      }
      case 'setLength': {
        if (!isHost || this.room.phase !== 'lobby') break;
        const length = Math.max(1, Math.min(100, Math.floor(msg.length)));
        const { players, hostId } = this.room;
        this.room = {
          ...createRoom({ code: this.party.id, hostId, questions: sampleQuestions(length) }),
          players,
        };
        break;
      }
      case 'start': {
        if (!isHost || this.room.phase !== 'lobby') break;
        this.room = startGame(this.room, Date.now());
        this.scheduleReveal();
        break;
      }
      case 'answer': {
        if (this.room.phase !== 'question') break;
        this.room = submitAnswer(this.room, sender.id, msg.index, Date.now());
        if (allAnswered(this.room)) {
          this.doReveal();
          return;
        }
        break;
      }
      case 'next': {
        if (!isHost) break;
        this.room = nextQuestion(this.room, Date.now());
        if (this.room.phase === 'question') this.scheduleReveal();
        break;
      }
    }
    this.broadcast();
  }
}
