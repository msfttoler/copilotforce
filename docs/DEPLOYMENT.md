# Deployment

CopilotForce has two deployable pieces:

1. **The static client** (`apps/web` → `dist/`) — any static host works.
2. **The realtime server** (`apps/web/party/server.ts`) — deployed to PartyKit.

Solo mode needs only the static client. Multiplayer needs both, with the client
pointed at the server via `VITE_PARTYKIT_HOST`.

## 1. Deploy the realtime server (PartyKit)

```bash
cd apps/web
npx partykit login        # one-time, uses your GitHub account
npm run party:deploy      # deploys party/server.ts
```

PartyKit prints your server host, e.g. `copilotforce.<your-account>.partykit.dev`.
Note it for the next step. The free tier is sufficient for workshops.

## 2. Build & deploy the client

Set the realtime host at build time, then build:

```bash
cd apps/web
VITE_PARTYKIT_HOST=copilotforce.<your-account>.partykit.dev npm run build
```

Publish `apps/web/dist/` to your static host.

### GitHub Pages

If serving from `https://<user>.github.io/<repo>/`, set Vite's base so asset paths
resolve under the sub-path:

```bash
VITE_PARTYKIT_HOST=copilotforce.<your-account>.partykit.dev \
  npx vite build --base=/<repo>/
```

Then publish `dist/` (e.g. via the `actions/deploy-pages` workflow or by pushing to a
`gh-pages` branch). Players join at
`https://<user>.github.io/<repo>/?join=CODE` — the same link encoded in the host's QR.

## Local development

```bash
# terminal 1 — realtime server
npm --prefix apps/web run party:dev      # ws://127.0.0.1:1999

# terminal 2 — client (defaults to the local server)
npm run dev                               # http://localhost:5173
```

## Notes

- The first browser to connect to a room becomes the **host**; everyone else is a
  player. Share the link only after pressing **Host**.
- Rooms are ephemeral: state lives in the PartyKit room while at least one client is
  connected. There is no database to manage.
