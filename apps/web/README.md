# @copilotforce/web

The CopilotForce client (React + Vite) and its PartyKit realtime server.

- `src/` — UI: solo mode, the realtime arena (`src/arena/`), and screens.
- `party/server.ts` — the authoritative PartyKit server (reuses `@copilotforce/engine`).

See the [repository README](../../README.md) for setup, and
[`docs/DEPLOYMENT.md`](../../docs/DEPLOYMENT.md) for hosting.

## Scripts

| Command                | Description                            |
| ---------------------- | -------------------------------------- |
| `npm run dev`          | Vite dev server (solo works offline)   |
| `npm run party:dev`    | PartyKit server on `:1999` (multiplayer) |
| `npm run build`        | Production build to `dist/`            |
| `npm run lint`         | ESLint                                 |
| `npm run party:deploy` | Deploy the realtime server to PartyKit |

## Configuration

`VITE_PARTYKIT_HOST` points the client at the realtime server. Defaults to
`127.0.0.1:1999` for local dev; set it to your deployed PartyKit host in production.
