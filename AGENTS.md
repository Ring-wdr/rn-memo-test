# Local Note Copilot Agent Guide

## Scope

This repo is a workspace for a local-first mobile note prototype.

- Preserve the generated scaffolds from `create-expo-app` and `fastify-cli` unless there is a clear reason to replace them.
- Prefer repo-local skills in `.codex/skills` when the task matches one of the areas below.
- Use `npm` workspace commands from the repo root.
- For Expo-native packages, prefer `npx expo install ...` over raw `npm install`.

## Architecture

- `apps/mobile`: Expo Router app, SQLite persistence, local HTTP calls to the AI server
- `apps/local-ai-server`: Fastify API, Ollama model discovery, structured generation
- `packages/shared`: types shared by mobile and server

## Validation

- Mobile typecheck: `npm run typecheck:mobile`
- Server build: `npm run build:server`
- Run server: `npm run dev:server`
- Run mobile: `npm run dev:mobile`

## Skill Maintenance

- Use `skill-creator` at `$CODEX_HOME/skills/.system/skill-creator/SKILL.md` before changing any repo-local skill in `.codex/skills` when `CODEX_HOME` is set; otherwise use `~/.codex/skills/.system/skill-creator/SKILL.md`.
- Use `skill-creator` at `$CODEX_HOME/skills/.system/skill-creator/SKILL.md` before changing skill-trigger guidance in `AGENTS.md` when `CODEX_HOME` is set; otherwise use `~/.codex/skills/.system/skill-creator/SKILL.md`.
- Treat changes to skill descriptions, trigger rules, workflow instructions, validation steps, or other content that affects how a skill-governed task is executed as skill updates, not ordinary doc edits.

## Skill Triggers

Use `.codex/skills/local-note-copilot-mobile-ui` when the request is about:

- Expo Router screens
- navigation, layout, theming, spacing, styling
- note list, note editor, history, settings UI
- components in `apps/mobile/src/app`, `apps/mobile/src/components`, `apps/mobile/src/constants/ui.ts`
- small or straightforward UI fixes that do not require a broader design rethink

Use `.codex/skills/local-note-copilot-mobile-design` when the request is about:

- redesigning mobile UX, router flow, layout hierarchy, or visual language
- rethinking navigation, information architecture, screen composition, or broader product feel
- requests that explicitly mention `$impeccable`
- design-heavy changes in `apps/mobile/src/app`, `apps/mobile/src/components`, `apps/mobile/src/constants/ui.ts`
- consult the skill itself for the detailed design-change workflow and delivery rules

Use `.codex/skills/local-note-copilot-mobile-data` when the request is about:

- SQLite schema or bootstrap
- repository logic, note persistence, AI result history, settings persistence
- app-side request flow in `apps/mobile/src/api/client.ts`
- files in `apps/mobile/src/db`, `apps/mobile/src/api`, `apps/mobile/src/lib`

Use `.codex/skills/local-note-copilot-ai-server` when the request is about:

- Fastify routes or plugins
- Ollama model discovery and selection
- prompts, `generateObject`, structured output, `zod` validation
- files in `apps/local-ai-server/src`

Use `.codex/skills/local-note-copilot-workspace` when the request is about:

- shared types in `packages/shared`
- repo-level scripts, workspace wiring, run/build workflow
- cross-app changes that touch both mobile and server

If a task spans more than one area, use the minimum relevant set.
