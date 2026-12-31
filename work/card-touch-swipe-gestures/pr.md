---
task: card-touch-swipe-gestures
artifact: pr
branch: card-touch-swipe-gestures
base: main
updated_commit: none
pr: https://github.com/stfMit/taboo-pwa/pull/11
---

# feat(ui): add direct touch/pointer swipe gestures on Taboo cards

## Summary

Adds native Pointer Event drag-and-swipe gestures directly on the active Taboo card on `ActiveRoundScreen` (`touch-action: none`): swiping left triggers **Tabu** (`-1` + rubber chicken sound), swiping up triggers **Pas** (`0`), and swiping right triggers **Corect** (`+1`), while keeping all existing action buttons fully functional, snapping back below threshold, and guarding right-swipe during **Ambele echipe**.

## Changes

- `src/screens/ActiveRoundScreen.jsx`: added `drag` state, `pointerStartRef`, and Pointer Event handlers (`onPointerDown`/`Move`/`Up`/`Cancel`) with dominant-axis thresholds (`80px` horizontal, `70px` upward) and `both_teams` right-swipe guard.
- `src/screens/ActiveRoundScreen.module.css`: added `touch-action: none`, `user-select: none`, `cursor: grab`, and `.dragging`.
- `test/CardSwipeGestures.test.jsx`: added tests for left/up/right swipes, below-threshold snap-back, and `both_teams` guard; all 47 existing tests pass unchanged.

## How to test

```bash
npm ci
npm test
npm run lint
npm run build
```

Manual check: open on phone or desktop (`npm run preview`), start a round, and drag the Taboo card left (**Tabu**), up (**Pas**), or right (**Corect**) while verifying the buttons still work.

## Quality gates

| Gate | Task file | Result |
| --- | --- | --- |
| Plan critique | `critique.md`, round 1 | approved |
| Code review | `review.md`, round 1 | approved |
| Tests | `test-report.md`, round 1 | pass |

## Tech debt

- None

## Follow-ups

- None
