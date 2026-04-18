# Global Route Bar Design

**Date:** 2026-04-18

**Goal:** Add a single reusable top bar that appears across the mobile app and changes dynamically based on the current Expo Router location.

## Problem

The mobile app currently hides native Expo Router headers and lets each screen render its own heading. That gives the UI flexibility, but it also creates duplicated top-bar logic and makes route context feel inconsistent across tabs and stack detail screens.

The recently added `ScreenTopBar` works at the screen level, but it does not satisfy the stronger requirement of being visible across the whole router and updating automatically as the current route changes.

## Chosen Approach

Render a single global route bar from `apps/mobile/src/app/_layout.tsx`.

- Keep `headerShown: false` for the router.
- Place a `GlobalRouteBar` above the current stack content inside the root layout.
- Derive title and back-button visibility from the active route using Expo Router state helpers.
- Exclude route-specific actions such as save/delete from the global bar.
- Let each screen keep only content-specific controls inside its own body.

## Route Behavior

- `(tabs)/index`
  - title: `내 로컬 노트`
  - back button: hidden
- `(tabs)/history`
  - title: `정리 이력`
  - back button: hidden
- `(tabs)/settings`
  - title: `연결 설정`
  - back button: hidden
- `notes/[id]`
  - title: `메모 편집` or `새 메모`
  - back button: shown when router can go back

Unknown routes should fall back to a safe generic header instead of rendering nothing.

## Component Boundaries

- `GlobalRouteBar`
  - presentation shell for the global bar
  - receives resolved route metadata plus back handler
- route metadata resolver
  - maps pathname and params into a small header model
  - keeps route text logic outside the UI component
- root layout integration
  - renders the bar once
  - places stack content below it with the correct safe-area spacing

`ScreenTopBar` should stop acting as the primary route header on screens where the global bar now covers that job. Screen files may keep smaller section headers when they still add content value.

## UX Details

- The global bar should match the existing dark glass-panel design language.
- The bar should stay compact enough to work on every route without pushing too much content below the fold.
- Title changes immediately when navigation changes.
- The back button should only reflect router navigation state, not screen-specific workflows.

## Implementation Notes

- Use Expo Router hooks that are safe in layout components, such as pathname/segments/router access.
- Keep route metadata in a plain mapping helper so new routes can be added without editing the presentation logic.
- Add top spacing only once in the root layout to avoid double headers or inconsistent vertical rhythm.
- Remove duplicated route-header usage from `history`, `settings`, and `notes/[id]` where it conflicts with the new global bar.

## Verification

- `npm run typecheck:mobile`
- Manual visual check in the dev build:
  - the bar appears on tabs and note detail screens
  - titles and subtitles change with navigation
  - the back button appears only on stack detail routes
  - no screen shows a duplicated route header
