---
task: card-3d-and-swipe-animations
artifact: pr
branch: card-3d-and-swipe-animations
base: main
updated_commit: none
pr: https://github.com/stfMit/task-api/pull/8
---

# feat(ui): 3D playing-card deck styling and directional swipe animations

## Summary

Upgrades the Taboo card on `ActiveRoundScreen` to a 3D playing-card presentation sitting atop a 2-layer physical deck stack (with team-colored header band, corner `T` indices, and elevation shadows), and adds ~220ms GPU-composited directional swipe-away animations (**Tabu** → left, **Pas** → up, **Corect** / per-team `+1` → right) while the next card rises smoothly from the stack without blocking rapid taps.

## Changes

- `src/screens/ActiveRoundScreen.jsx`: extracted `CardFace`, added 2-layer deck stack behind the active card, and added an `aria-hidden` `pointer-events: none` outgoing swipe overlay with unmount cleanup.
- `src/screens/ActiveRoundScreen.module.css`: added 3D playing-card styling, `cardEnter`/`swipeLeft`/`swipeRight`/`swipeUp` keyframes, and `@media (prefers-reduced-motion: reduce)`.
- `test/CardAnimations.test.jsx`: added tests for outgoing swipe directions, non-blocking rapid taps, and reduced-motion support; all 38 existing tests pass unchanged.

## How to test

```bash
npm ci
npm test
npm run lint
npm run build
```

Manual check: run `npm run preview`, start a round, and tap **Tabu** (swipes left), **Pas** (swipes up), and **Corect** (swipes right) while observing the 3D playing-card deck stack and rapid-tap responsiveness.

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
