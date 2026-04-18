# Local Note Copilot

Local-first mobile note assistant prototype.

- Mobile app: Expo Router + React Native + SQLite
- Local AI server: Fastify + `ai` + `ai-sdk-ollama`
- Shared types: workspace package in `packages/shared`

## What It Does

- Create and edit notes on device
- Save note data and AI results in SQLite
- Run local AI actions against Ollama-backed endpoints
- View saved AI history and adjust local server/model settings

## Workspace Layout

- `apps/mobile`: Expo mobile app
- `apps/local-ai-server`: Fastify server that talks to Ollama
- `packages/shared`: shared domain and API types
- `.codex/skills`: project-local Codex skills for next sessions

## Run

From the repo root:

```powershell
npm install
npm run dev:server
```

In a second terminal:

```powershell
npm run dev:mobile
```

Useful checks:

```powershell
npm run build:server
npm run typecheck:mobile
```

## Local Server Defaults

- Fastify server: `http://127.0.0.1:8787`
- Ollama base URL: `http://127.0.0.1:11434`
- Model is resolved from `OLLAMA_MODEL` first, otherwise the first installed Ollama model

If testing on a real device, update the app setting for `llmBaseUrl` to the host machine's reachable LAN IP.

## Mobile Feature Map

- `apps/mobile/src/app/index.tsx`: note list and entry point
- `apps/mobile/src/app/notes/[id].tsx`: note editor and AI actions
- `apps/mobile/src/app/history.tsx`: saved AI result history
- `apps/mobile/src/app/settings.tsx`: local server and model selection
- `apps/mobile/src/db`: SQLite bootstrap and repositories
- `apps/mobile/src/api/client.ts`: app-side HTTP client

## Server Feature Map

- `apps/local-ai-server/src/services/ai.service.ts`: Ollama-backed structured generation
- `apps/local-ai-server/src/clients/ollama.client.ts`: model discovery and resolution
- `apps/local-ai-server/src/routes`: health, models, and `v1/*` AI routes

## Project Skills

The repo includes project-local skills under `.codex/skills`:

- `$local-note-copilot-mobile-ui`
- `$local-note-copilot-mobile-data`
- `$local-note-copilot-ai-server`
- `$local-note-copilot-workspace`

The intended trigger map is documented in [AGENTS.md](./AGENTS.md).
