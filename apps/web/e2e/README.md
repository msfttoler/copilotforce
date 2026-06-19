# End-to-end smokes

Real-browser checks driven by [Playwright](https://playwright.dev/). The runner
builds the client, boots the PartyKit server + a static preview, exercises both
surfaces, then tears everything down.

```bash
npm --prefix apps/web run test:e2e
```

Covers:

- **solo.spec.mjs** — a full solo round: speed scoring, per-question explanations,
  and the domain-breakdown results screen.
- **multiplayer.spec.mjs** — host + two players across separate browser contexts:
  lobby join, **anti-cheat** (no correct answer reaches a client before reveal),
  a full synced game, and final rankings.

Browsers are expected to be available locally (`npx playwright install chromium`
once). These smokes are intentionally kept out of CI to avoid browser downloads;
CI runs lint, typecheck, the unit suites, and the build.
