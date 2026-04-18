# AI Action Feedback Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make AI action execution on the note detail screen clearly visible with panel-level blocking feedback.

**Architecture:** Keep the change local to the note detail screen. Add a small piece of screen state for the active AI action, derive user-facing copy from that state, and render a positioned overlay inside the existing glass panel while requests are running.

**Tech Stack:** Expo Router, React Native, TypeScript, existing `GlassPanel` and `StatusPill` components

---

### Task 1: Add active AI action state and running copy

**Files:**
- Modify: `apps/mobile/src/app/notes/[id].tsx`

- [ ] Add `ActivityIndicator` to the React Native imports.
- [ ] Add `activeAction` state with type `AiActionType | null`.
- [ ] Add a small helper function or mapping that converts `summary`, `tags`, `todos`, and `all` into user-facing running labels.
- [ ] Update `handleRunAction` to set `activeAction` before the request starts and clear it when the request finishes.
- [ ] Clear `activeAction` on both success and failure paths so the overlay cannot get stuck.

### Task 2: Render panel overlay and tune layout

**Files:**
- Modify: `apps/mobile/src/app/notes/[id].tsx`

- [ ] Mark the AI panel as a positioned container.
- [ ] Render a conditional overlay inside the AI panel when `status === 'running'`.
- [ ] Show a spinner, the action-specific running title, and one helper line inside the overlay.
- [ ] Keep the underlying section visible but non-interactive through existing disabled button logic and the overlay.
- [ ] Add only the styles needed for the overlay, preserving the current dark glass look.

### Task 3: Verify and capture final state

**Files:**
- Modify: `apps/mobile/src/app/notes/[id].tsx`

- [ ] Run `npm run typecheck:mobile` from the repo root and confirm it passes.
- [ ] Review the diff for accidental changes outside the note detail screen.
- [ ] Summarize the behavior change and call out that the final visual confirmation should be done in the dev build.
