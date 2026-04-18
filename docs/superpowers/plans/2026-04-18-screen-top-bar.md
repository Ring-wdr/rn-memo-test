# Screen Top Bar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Introduce a reusable mobile top bar for router-aware screen context and apply it to the history and note detail screens.

**Architecture:** Keep the Expo Router headers disabled and add a shared `ScreenTopBar` presentation component in the mobile UI layer. Screens opt into the shared top bar by passing their own title, subtitle, optional back handler, and optional right-side actions.

**Tech Stack:** Expo Router, React Native, TypeScript, `GlassPanel`, existing theme tokens

---

### Task 1: Add the reusable top bar component

**Files:**
- Create: `apps/mobile/src/components/ScreenTopBar.tsx`

- [ ] Write the shared component with props for `eyebrow`, `title`, `subtitle`, `showBackButton`, `onBackPress`, and `rightSlot`.
- [ ] Reuse `GlassPanel` for the shell and local styles for the back pill and copy layout.
- [ ] Keep the component presentation-only so screens remain responsible for router behavior.

### Task 2: Apply the top bar to the history screen

**Files:**
- Modify: `apps/mobile/src/app/(tabs)/history.tsx`

- [ ] Replace the ad-hoc text header with `ScreenTopBar`.
- [ ] Surface the history count through the top bar’s `rightSlot`.
- [ ] Keep the existing list, empty state, and item rendering behavior unchanged.

### Task 3: Apply the top bar to the note detail screen

**Files:**
- Modify: `apps/mobile/src/app/notes/[id].tsx`

- [ ] Replace the current header button row with `ScreenTopBar`.
- [ ] Pass a back handler and preserve the save/delete actions in the right slot.
- [ ] Keep the rest of the editor, AI action panel, and result layout unchanged.

### Task 4: Verify the mobile app compiles cleanly

**Files:**
- Modify: `apps/mobile/src/components/ScreenTopBar.tsx`
- Modify: `apps/mobile/src/app/(tabs)/history.tsx`
- Modify: `apps/mobile/src/app/notes/[id].tsx`

- [ ] Run `npm run typecheck:mobile` from the repo root.
- [ ] Review the final diff for accidental changes outside the intended files.
- [ ] Summarize the new reusable top bar behavior and note that final visual confirmation should still happen in the Expo dev build.
