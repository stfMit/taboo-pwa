---
task: card-touch-swipe-gestures
artifact: plan
version: 1
scope_version: 1
answers_critique_round: 0
---

# Plan: Direct card touch/pointer swipe gestures

## Summary

Add native Pointer Event drag-and-swipe handling to the active `.tabooCard` on `ActiveRoundScreen` (`touch-action: none`) so players can swipe left (**Tabu** `-1`), up (**Pas** `0`), or right (**Corect** `+1`) while keeping all existing action buttons working, snapping back smoothly below threshold, and guarding right-swipe during **Ambele echipe**.

## Context

- `src/screens/ActiveRoundScreen.jsx`: already has `handleOutcome(outcome, scoringTeamId)` which triggers `playTabooSound()` on `"taboo"` and launches the directional outgoing card animation.
- `src/screens/ActiveRoundScreen.module.css`: already styles `.tabooCard` and directional swipe borders.

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `src/screens/ActiveRoundScreen.jsx` | modify | Add `drag` state (`{ dx, dy, active }`), `pointerStartRef`, and Pointer Event handlers (`onPointerDown`/`Move`/`Up`/`Cancel`) on the active `<article className={styles.tabooCard}>` |
| 2 | `src/screens/ActiveRoundScreen.module.css` | modify | Add `touch-action: none; cursor: grab;` on `.tabooCard`, `.dragging` (`cursor: grabbing; transition: none; animation: none;`), and `.snapBack` (`transition: transform 180ms ease-out`) |
| 3 | `test/CardSwipeGestures.test.jsx` | create | Verify left/up/right pointer swipes, below-threshold snap-back, and `both_teams` right-swipe guard (`TEST-3`) |

## Steps

### Step 1. Add Pointer Event swipe logic in `src/screens/ActiveRoundScreen.jsx`

- Constants: `SWIPE_X_THRESHOLD = 80`, `SWIPE_UP_THRESHOLD = 70`.
- State: `drag` (`{ dx: 0, dy: 0, active: false }`) and `pointerStartRef` (`null` or `{ id, x, y }`).
- Handlers:
  - `handlePointerDown(event)`: store `{ id: event.pointerId, x: event.clientX, y: event.clientY }`, call `event.currentTarget.setPointerCapture?.(event.pointerId)`, and set `drag({ dx: 0, dy: 0, active: true })`.
  - `handlePointerMove(event)`: if `!pointerStartRef.current` or `event.pointerId !== pointerStartRef.current.id`, return; update `drag({ dx: event.clientX - start.x, dy: event.clientY - start.y, active: true })`.
  - `handlePointerEnd(event)`: compute final `(dx, dy)` from `pointerStartRef.current`, clear `pointerStartRef.current = null`, reset `setDrag({ dx: 0, dy: 0, active: false })`, and resolve outcome:
```javascript
if (Math.abs(dx) >= Math.abs(dy)) {
  if (dx <= -SWIPE_X_THRESHOLD) {
    handleOutcome("taboo");
  } else if (dx >= SWIPE_X_THRESHOLD && !isBothTeams) {
    handleOutcome("correct");
  }
} else if (dy <= -SWIPE_UP_THRESHOLD) {
  handleOutcome("pass");
}
```
  - `handlePointerCancel()`: clear `pointerStartRef.current = null` and reset `setDrag({ dx: 0, dy: 0, active: false })`.
- Apply inline `style` when `drag.active`: `transform: translate3d(${drag.dx}px, ${drag.dy}px, 0) rotate(${drag.dx * 0.04}deg)`.

### Step 2. Update `src/screens/ActiveRoundScreen.module.css`

- Add `touch-action: none; user-select: none; cursor: grab;` on `.tabooCard`.
- Add `.dragging { cursor: grabbing; animation: none; transition: none; }`.

### Step 3. Add `test/CardSwipeGestures.test.jsx`

Test left swipe (`taboo`), up swipe (`pass`), right swipe (`correct`), small drag below threshold (no outcome), and right swipe during `both_teams` (no outcome).

## Interfaces and data

No prop or engine signature changes.

## Tests

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | Existing 16 test files | All 47 existing tests keep passing unchanged | R5 | existing |
| T2 | `test/CardSwipeGestures.test.jsx` | Pointer swipes left (`-100px`), up (`-90px`), and right (`+100px`) call `onOutcome` with `"taboo"`, `"pass"`, and `"correct"` | R1, R2 | new |
| T3 | `test/CardSwipeGestures.test.jsx` | Small drag (`+30px`) snaps back without calling `onOutcome` | R3 | new |
| T4 | `test/CardSwipeGestures.test.jsx` | Right swipe during `both_teams` does not call `onOutcome`, while left swipe still triggers `"taboo"` | R4 | new |

Commands: `npm test`, `npm run lint`, `npm run build`.

## Placeholders and tech debt

None introduced.

## Size

- Production code: about 75 changed lines in 2 files; new runtime dependencies: none.
- Increment budget: fits (limit: 300 lines, 10 files, 1 runtime dependency).

## Risks

- `jsdom` does not implement `setPointerCapture`: mitigated by optional chaining `event.currentTarget.setPointerCapture?.(event.pointerId)`.
