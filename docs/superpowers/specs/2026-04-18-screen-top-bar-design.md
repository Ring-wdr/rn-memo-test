# Screen Top Bar Design

**Date:** 2026-04-18

**Goal:** Add a reusable mobile top bar that makes router-level navigation and screen context easier to understand without switching the app back to native navigator headers.

## Problem

The mobile app currently hides Expo Router headers globally and lets each screen build its own title area. That keeps the visual style flexible, but it also means back navigation, titles, and header actions are inconsistent from screen to screen.

The history screen especially reads like a content section instead of a navigable place in the app, while the note detail screen already carries ad-hoc header controls that should become reusable.

## Chosen Approach

Create a shared `ScreenTopBar` component in the mobile UI layer and apply it to the history flow first.

- Keep `headerShown: false` in the router.
- Render a glass-panel top bar inside each screen instead of enabling native stack headers.
- Support the common pieces that are useful across the router:
  - optional back button
  - eyebrow label
  - main title
  - helper subtitle
  - optional right-side action slot
- Use the same component for the history screen and the note detail screen so the pattern is proven in both tab-root and stack-detail contexts.

## UX Details

- The top bar should feel like part of the existing dark glass system, not like a default navigation bar.
- The history screen uses the top bar as a contextual summary header and can show the current history count in the right slot.
- The note detail screen uses the same component with a back button and action buttons on the right.
- The layout should wrap cleanly on narrower mobile widths instead of assuming a wide header row.

## Implementation Notes

- Reuse `GlassPanel` for the shell to preserve the current visual direction.
- Keep router behavior outside the shared component by passing `onBackPress` from the screen.
- Accept `rightSlot` as `ReactNode` so screens can provide actions without overdesigning a new API.
- Keep screen-specific content like note editor summaries and history empty states outside the top bar.

## Verification

- `npm run typecheck:mobile`
- Manual visual check in the dev build:
  - history screen shows the new top bar and history count
  - note detail screen shows a consistent back/action top bar
  - action layout wraps correctly on smaller widths
  - no screen falls back to the hidden native header
