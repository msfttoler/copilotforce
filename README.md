# CopilotForce

CopilotForce is now separated into its own repository so it can evolve as a standalone, modular learning platform.

## Structure

- `apps/web` - current production web arena (host + player flows)
- `packages/engine` - game/session logic module boundary
- `packages/content` - question banks, domain weights, and round templates
- `packages/ui` - shared UI components and design tokens

## Quick start

```bash
npm --prefix apps/web install
npm run dev
```

## Initial modularization roadmap

1. Extract question bank and weighting into `packages/content`
2. Extract scoring, timing, and round state into `packages/engine`
3. Keep `apps/web` as a thin presentation layer
4. Add test suite for engine and content packages
5. Add adapters for future game modes (Boss Battle, Error Clinic, Mock Exam)

## Current status

The existing CopilotForce app has been copied in as the baseline implementation and is ready for iterative modular refactors.
