---
name: local-note-copilot-mobile-ui
description: Update the Expo Router mobile UI for Local Note Copilot. Use when the task is about screens, navigation, layout, styling, spacing, interaction states, or component structure in the mobile app, especially files under apps/mobile/src/app, apps/mobile/src/components, and apps/mobile/src/constants/ui.ts.
---

# Local Note Copilot Mobile Ui

## Overview

Edit the mobile presentation layer while preserving the current dark glass-panel visual language.
Keep routing simple, prefer focused screen changes, and avoid unnecessary state abstractions.

## File Map

- `apps/mobile/src/app/index.tsx`: note list landing screen
- `apps/mobile/src/app/notes/[id].tsx`: note editor and AI action surface
- `apps/mobile/src/app/history.tsx`: AI history screen
- `apps/mobile/src/app/settings.tsx`: server/model settings screen
- `apps/mobile/src/components/ActionButton.tsx`: button variants
- `apps/mobile/src/components/GlassPanel.tsx`: panel shell
- `apps/mobile/src/components/StatusPill.tsx`: compact status tag
- `apps/mobile/src/constants/ui.ts`: colors and spacing tokens

## Working Rules

- Preserve Expo Router structure instead of replacing it with custom navigation.
- Reuse `ActionButton`, `GlassPanel`, and `StatusPill` before introducing new primitives.
- Keep styling centralized in `constants/ui.ts` when adding or changing tokens.
- Favor direct screen-level state for this prototype unless the change clearly needs shared state.
- Match the existing visual direction: dark background, soft cyan/amber accents, rounded glass panels.

## Validation

- Run `npm run typecheck:mobile` after meaningful UI edits.
- If the change depends on native Expo packages, install them with `npx expo install`.
