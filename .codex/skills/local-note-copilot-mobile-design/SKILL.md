---
name: local-note-copilot-mobile-design
description: Redesign the Local Note Copilot mobile app UX, router flow, layout hierarchy, or visual language with the repo's impeccable design context. Use when the request is about design changes, navigation or information architecture rethinks, screen composition, layout overhauls, visual system changes, interaction feel, or broader aesthetic direction in `apps/mobile/src/app`, `apps/mobile/src/components`, and `apps/mobile/src/constants/ui.ts`, especially when the user explicitly mentions `$impeccable` or the work is broader than a narrow UI fix.
---

# Local Note Copilot Mobile Design

## Overview

Handle design-led mobile app changes for Local Note Copilot.
Use this skill when the request is about how the app should feel, flow, and present information, not just how to patch one UI element.

## Workflow

1. Read `.impeccable.md` at the repo root before making design decisions.
2. Use the system `$impeccable` skill when the request explicitly mentions it or when the change needs stronger visual direction, layout quality, or product feel.
3. Decide whether the task is a true design change or a narrow UI fix before editing code.
4. Shape the app through Expo Router structure, route grouping, screen hierarchy, and layout changes instead of ad-hoc navigation hacks.
5. Keep the note-taking workflow primary:
   home and note detail lead,
   AI remains supportive,
   history and settings stay secondary.
6. Prefer mobile-native editorial or list flows for shared layout, and use card containment only where the content genuinely benefits from stronger separation.
7. Prefer production-grade restraint over flashy decoration.

## Decision Rules

- Use this skill for router redesigns, layout overhauls, visual system changes, information architecture updates, interaction polish, and design-heavy screen work.
- Use this skill first when the request explicitly mentions `$impeccable`.
- Prefer `$local-note-copilot-mobile-ui` only when the request is a narrow UI correction without broader design intent.
- Do not use this skill for SQLite, repository, API client, or server work.

## File Focus

- `apps/mobile/src/app`: route structure and screen layouts
- `apps/mobile/src/components`: shared visual primitives used by multiple screens
- `apps/mobile/src/constants/ui.ts`: design tokens and palette
- `.impeccable.md`: design context source of truth

## Delivery Rules

- Start by clarifying the target experience in terms of flow, hierarchy, and layout direction before implementation.
- Prefer reusable route-aware structures over one-off per-screen design hacks.
- Preserve generated Expo scaffolds unless there is a clear product reason to replace them.
- Keep changes grounded in the existing app architecture so design improvements do not break local-first behavior.

## Validation

- Run `npm run typecheck:mobile` after meaningful design edits.
- When routing changes, verify affected paths and route names still match Expo Router typing.
