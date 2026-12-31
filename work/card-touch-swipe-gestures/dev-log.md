---
task: card-touch-swipe-gestures
artifact: dev-log
plan_version: 1
round: 1
status: done
---

# Development log: card-touch-swipe-gestures

## Increment 1: 1 & 2. Direct Pointer Event swipe gestures on `.tabooCard`

- Commit: `69f8ba2` feat(ui): add direct touch/pointer swipe gestures on Taboo cards
- Changes:
  - `src/screens/ActiveRoundScreen.jsx`: added `drag` state, `pointerStartRef`, and Pointer Event handlers (`handlePointerDown`/`Move`/`End`/`Cancel`) with dominant-axis threshold detection (`SWIPE_X_THRESHOLD = 80`, `SWIPE_UP_THRESHOLD = 70`) and `both_teams` right-swipe guard.
  - `src/screens/ActiveRoundScreen.module.css`: added `touch-action: none`, `user-select: none`, `cursor: grab`, and `.dragging`.
- Decisions: reused `handleOutcome` so swiping left triggers the rubber chicken sound and directional exit animation identically to tapping the buttons.
- Tests: covered by T2–T4 in Increment 2.
- Review focus: `setPointerCapture?.()` optional chaining and `both_teams` right-swipe guard.
- Deviation from the plan: combined Steps 1 and 2 into one commit since JSX and CSS changes are coupled.

## Increment 2: 3. Add `CardSwipeGestures` tests

- Commit: `198a53a` test(ui): add card pointer swipe gesture tests
- Changes:
  - `test/CardSwipeGestures.test.jsx`: added T2 (`taboo` left, `pass` up, `correct` right), T3 (below-threshold snap-back), and T4 (`both_teams` right-swipe guard).
- Decisions: none.
- Tests: T2, T3, T4 (plus all 47 existing tests).
- Review focus: dominant-axis gesture coverage.
- Deviation from the plan: none.

## Commands

| Command | Result |
| --- | --- |
| test: `npm test` | 50 passed, 0 failed (17 test files) |
| lint: `npm run lint` | no problems (0 errors, 0 warnings) |
| build: `npm run build` | succeeded (`dist/` built in 837ms) |

## Notes for testing

- Open `http://localhost:5173/` (live via HMR!) and drag a Taboo card left (**Tabu**), up (**Pas**), or right (**Corect**) while verifying all buttons still work.
