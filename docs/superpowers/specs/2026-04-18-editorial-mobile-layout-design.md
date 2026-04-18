# Editorial Mobile Layout Design

**Date:** 2026-04-18

**Goal:** Replace the repeated card-section feel across the mobile app with a more native-feeling editorial scroll layout, while keeping cards only for truly bounded internal content and moving settings into history-aware subroutes.

## Problem

The current mobile app repeats rounded card containers at too many levels:

- page-level sections feel boxed in
- summary metrics are presented as small cards
- settings are grouped into large repeated panels
- note detail treats editing, AI actions, and results as equally weighted card blocks

This flattens hierarchy and makes the app feel more like a stack of dashboard cards than a mobile-first note app. The design context for the project explicitly calls for restrained, trustworthy, editorial note-taking rather than decorative boxed UI.

## Chosen Approach

Adopt an editorial scroll layout as the common mobile structure.

- Keep the global route bar as the single shared app-level header.
- Remove card-shaped framing from common page layout structure.
- Let screens read like one continuous mobile document with type, spacing, dividers, and list rhythm doing most of the hierarchy work.
- Keep cards only where visual containment is genuinely useful:
  - editable writing surfaces
  - AI result groupings
  - overlays and empty states
  - small bounded controls when a plain row would be unclear
- Convert settings from one long page into a settings home plus dedicated subroutes so navigation history works naturally.

## Layout Direction

The app should feel like a refined editorial note interface rather than a dashboard.

- Screens should read top-to-bottom as one scroll story.
- Section hierarchy should come from typography, spacing, and grouping instead of repeated rounded boxes.
- Repeated equal-weight card clusters should be removed.
- Flat background plus restrained separators should be the default.
- A contained panel should feel exceptional, not normal.

## Screen-by-Screen Design

### Notes Index

- Keep the route title in the global bar.
- The body begins with a simple editorial masthead:
  - date
  - local contextual title
  - a compact inline meta line for note count and AI coverage
  - a clear new-note action
- Remove the three summary cards entirely.
- Search should read as part of the document flow, not as a card block.
- Notes should become a clean editorial list:
  - title
  - snippet
  - date
  - compact status pills
  - subtle dividers between rows

### History

- History should become an uninterrupted reading list.
- Each row should feel like an entry in a timeline or archive, not an isolated card.
- Keep only the empty state visually contained.
- Note title, timestamp, action type, summary snippet, tags, and todos should sit in a vertical reading rhythm with lighter separators.

### Settings Home

- The tab route `/settings` becomes a settings index screen rather than the full editing surface.
- The screen uses editorial sections and navigable rows instead of large panels.
- Each row describes a settings area and leads into a dedicated subroute.
- Recommended entries:
  - theme
  - local server
  - model selection

### Settings Subroutes

Create history-aware settings detail screens:

- `/settings/theme`
- `/settings/server`
- `/settings/model`

Each detail route should:

- focus on one topic
- use the global route bar title for navigation context
- show back behavior through router history
- keep the body simple and topic-specific
- avoid stacking large panels unless a control truly needs containment

### Note Detail

Note detail is the one place where some contained surfaces still make sense, but the hierarchy should be rebalanced.

- The editing area should feel closest to a writing surface, not a generic card stack.
- AI actions should read as a supporting tool area rather than a peer document section.
- Results should feel like a reading section with grouped output, not another equivalent card slab.
- Top-level layout should still flow editorially, even if some internal blocks stay contained.

## Routing Changes

- Keep the existing tab route for `settings`.
- Add nested Expo Router screens under the settings route so the app can push into specific setting topics.
- Update the global route-title resolver so these new settings subroutes receive distinct titles and show back navigation when appropriate.
- Preserve existing persistence and settings save logic; this is a layout and routing restructuring, not a data rewrite.

## Interaction Principles

- Common layout should feel native and mobile-first.
- Users should move through settings with standard push/back history rather than scrolling a long control page.
- Repeated introductory copy should be reduced.
- Buttons should be used with stronger hierarchy:
  - fewer primary actions at once
  - more row navigation and local secondary actions

## Visual Principles

- Prefer editorial spacing over container repetition.
- Prefer list rows, dividers, inset text blocks, and meta lines over repeated rounded rectangles.
- Avoid nested cards.
- Avoid converting every chunk of content into a panel.
- Preserve the project’s restrained, trustworthy tone.

## Implementation Notes

- Screen-level route headers that duplicate the global route bar should remain removed.
- Shared layout helpers may be introduced if they help establish a consistent editorial rhythm across screens.
- Existing `GlassPanel` should not disappear entirely, but its usage should become selective rather than structural.
- Settings subroutes should share the same data source and update functions already used by the current settings screen.

## Verification

- `npm run typecheck:mobile`
- Manual visual review in Expo:
  - common screens feel less boxed-in
  - notes and history read as editorial lists
  - settings home navigates into subroutes correctly
  - back navigation works through settings detail screens
  - the global route bar title updates correctly on settings subroutes
  - contained panels remain only where they add clarity
