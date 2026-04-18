---
name: local-note-copilot-mobile-data
description: Update the mobile data layer for Local Note Copilot. Use when the task is about SQLite tables, bootstrap logic, repositories, seeded data, persisted settings, AI result history, or the mobile-side HTTP client in apps/mobile/src/db, apps/mobile/src/api, and supporting utility files.
---

# Local Note Copilot Mobile Data

## Overview

Edit how the app stores notes and AI results on device and how the app talks to the local AI server.
Keep persistence simple and local-first; avoid introducing remote state management or unnecessary abstractions.

## File Map

- `apps/mobile/src/db/client.ts`: SQLite bootstrap and seed data
- `apps/mobile/src/db/repository.ts`: note, history, and settings queries
- `apps/mobile/src/api/client.ts`: HTTP calls to the local Fastify server
- `apps/mobile/src/lib/date.ts`, `apps/mobile/src/lib/id.ts`: local helpers
- `packages/shared/src`: shared API and domain contracts used by mobile and server

## Working Rules

- Keep SQLite as the single source of truth for notes, AI results, and settings.
- Preserve the current table split: `notes`, `ai_results`, `settings`.
- Prefer repository changes over scattering SQL directly in screens.
- Keep network calls in `api/client.ts`; do not mix fetch logic into screens unless there is a strong reason.
- When changing payload shape, update `packages/shared/src` first and then adjust both apps.

## Validation

- Run `npm run typecheck:mobile` after changing app-side data code.
- If the change touches shared types or request payloads, also run `npm run build:server`.
