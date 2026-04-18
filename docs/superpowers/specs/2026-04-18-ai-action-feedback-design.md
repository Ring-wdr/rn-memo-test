# AI Action Feedback Design

**Date:** 2026-04-18

**Goal:** Make AI action execution on the note detail screen feel unmistakably active by blocking only the AI action panel and showing clearer in-progress feedback.

## Problem

The note detail screen currently disables buttons during AI execution, but the visual feedback is weak. Users can miss that their tap was registered, and the existing `ready/running` pill can look detached from the section on smaller layouts.

## Chosen Approach

Use section-level blocking inside the AI action panel.

- Keep the editor and rest of the screen visible.
- Add a semi-opaque overlay only over the AI action panel while an AI request is running.
- Show a spinner, the current action label, and a short helper message inside the overlay.
- Continue disabling the action buttons during execution.
- Keep the existing status pill, but make the in-panel overlay the primary feedback.

## UX Details

- `summary` shows `요약 생성 중`
- `tags` shows `태그 제안 중`
- `todos` shows `할 일 추출 중`
- `all` shows `전체 분석 실행 중`
- Secondary helper copy: `잠시만 기다려주세요. 메모 내용과 연결 설정을 기준으로 처리하고 있습니다.`
- Overlay should visually belong to the glass panel and preserve the current dark/cyan design language.

## Implementation Notes

- Track the currently running AI action separately from the generic screen status.
- Render the overlay only when AI status is `running`.
- Style the AI panel as a positioned container so the overlay can fill it.
- Use `ActivityIndicator` from React Native instead of introducing a new component.

## Verification

- `npm run typecheck:mobile`
- Manual visual check in the dev build:
  - tapping an AI action immediately shows the overlay
  - overlay text matches the selected action
  - action buttons cannot be tapped repeatedly
  - overlay disappears after completion or failure
