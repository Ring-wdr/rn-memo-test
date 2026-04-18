---
name: local-note-copilot-workspace
description: Work on Local Note Copilot at the repo level. Use when the task spans both apps, changes shared types, modifies workspace scripts, updates root docs, or needs architecture and run/build guidance across apps/mobile, apps/local-ai-server, and packages/shared.
---

# Local Note Copilot Workspace

## Overview

Handle cross-cutting repo work without losing the project split between mobile, server, and shared contracts.
Prefer small coordinated changes over introducing new packages or frameworks.

## File Map

- `package.json`: root workspace scripts
- `README.md`: project overview and run instructions
- `AGENTS.md`: repo-specific working rules and skill triggers
- `packages/shared/src`: shared domain, DB, and API contracts

## Working Rules

- Keep shared types in `packages/shared/src` and consume them from both apps instead of duplicating interfaces.
- Keep root commands workspace-oriented and runnable from the repo root.
- Preserve the current architecture boundary:
  mobile owns persistence,
  server owns inference,
  shared owns contracts.
- When a task clearly belongs to one layer, prefer that layer's dedicated skill instead of this one.

## Validation

- Use the narrowest useful check:
  `npm run typecheck:mobile`,
  `npm run build:server`,
  or both when the contract changed.
