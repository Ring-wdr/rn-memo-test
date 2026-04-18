---
name: local-note-copilot-ai-server
description: Update the Local Note Copilot AI server. Use when the task is about Fastify routes, route loading, Ollama model discovery, prompt design, structured output generation with ai-sdk-ollama and zod, server startup, or files under apps/local-ai-server/src.
---

# Local Note Copilot Ai Server

## Overview

Edit the local Fastify service that wraps Ollama for note summarization, tagging, and todo extraction.
Keep the server focused on inference and validation; note storage remains in the mobile app.

## File Map

- `apps/local-ai-server/src/services/ai.service.ts`: prompts and `generateObject` orchestration
- `apps/local-ai-server/src/clients/ollama.client.ts`: installed-model discovery and default model resolution
- `apps/local-ai-server/src/routes/health/index.ts`: health route
- `apps/local-ai-server/src/routes/models/index.ts`: model list route
- `apps/local-ai-server/src/routes/v1/*/index.ts`: action endpoints
- `apps/local-ai-server/src/plugins/cors.ts`: CORS registration
- `apps/local-ai-server/src/lib/env.ts`: runtime defaults

## Working Rules

- Keep routes folder-shaped when the URL segment matters; `fastify-cli` autoload maps folders cleanly.
- Use shared request and response shapes from `packages/shared` when the server contract changes.
- Keep structured responses validated with `zod`.
- Prefer `generateObject` for deterministic JSON output instead of post-processing free-form text.
- Resolve the model from the request first, then `OLLAMA_MODEL`, then the first installed Ollama model.

## Validation

- Run `npm run build:server` after meaningful server changes.
- For contract changes that affect mobile, also run `npm run typecheck:mobile`.
- Sanity-check changed routes against a running Ollama instance when feasible.
