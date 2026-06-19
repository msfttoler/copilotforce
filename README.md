# CopilotForce ⚡

A fast, gamified **GH-300 (GitHub Copilot certification) quiz arena**. Train solo
against the clock, or run a live **cross-device battle** where players join from any
browser via a code or QR — Kahoot-style, but built for Copilot exam prep.

```
┌─────────────┐     ┌──────────────────────┐     ┌─────────────────┐
│  Solo (🎮)  │     │  Host the arena (🎙️) │     │  Battle (⚡)     │
│  train solo │     │  projected + QR/code │     │  join from any   │
│  vs. clock  │     │  authoritative server│     │  browser         │
└─────────────┘     └──────────────────────┘     └─────────────────┘
        \_______________________ same engine ______________________/
```

## Highlights

- **Speed-based scoring + streaks** — answer fast for more points.
- **Real-time multiplayer** over [PartyKit](https://www.partykit.io/): the server is
  authoritative and **never sends the correct answer to clients until reveal**.
- **Modular & tested** — game logic lives in framework-agnostic packages that run
  identically on the client (solo) and the server (multiplayer).
- **Domain-aware** — questions are stratified to mirror the official exam blueprint,
  and results break down your accuracy per domain.

## Repository layout

| Path                 | What it is                                                        |
| -------------------- | ----------------------------------------------------------------- |
| `apps/web`           | React + Vite client (solo + arena UI) and the PartyKit server     |
| `apps/web/party`     | PartyKit realtime server (`server.ts`)                            |
| `packages/engine`    | Pure, authoritative game state machine + scoring (no UI, no deps) |
| `packages/content`   | Typed question bank, zod schema, exam blueprint, sampler          |
| `packages/ui`        | _(reserved)_ shared UI primitives                                 |

## Quick start

```bash
npm install            # installs all workspaces

# Solo only:
npm run dev            # http://localhost:5173

# With live multiplayer (two terminals):
npm --prefix apps/web run party:dev     # PartyKit on :1999
npm run dev                             # client on :5173
```

Open the client, choose **Host** to get a code + QR, and join from another browser
window (or phone) via the link.

## Develop

```bash
npm test               # unit tests across packages (Vitest)
npm run typecheck      # type-check the engine + content packages
npm run lint           # lint the web app
npm run build          # production build of the client
```

## Deployment

See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — deploy the static client (e.g. GitHub
Pages) and the PartyKit server, then point the client at it with `VITE_PARTYKIT_HOST`.

## Architecture in one paragraph

`@copilotforce/content` owns the questions (validated by a zod schema) and a stratified
sampler. `@copilotforce/engine` is a pure reducer-style state machine
(`lobby → question → reveal → ended`) with speed scoring, streaks, per-player history,
leaderboards, and a `clientView` projection that hides answers until reveal. **Solo**
runs the engine locally in the browser; **multiplayer** runs the *same* engine inside a
PartyKit Durable Object (one per room) and broadcasts only the sanitized `clientView` to
each connected browser. Because both surfaces share one engine, scoring and rules can
never drift between them.
