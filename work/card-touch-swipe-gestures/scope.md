---
task: card-touch-swipe-gestures
artifact: scope
version: 1
status: confirmed
branch: card-touch-swipe-gestures
roadmap_item: new
---

# Scope: Direct card touch/pointer swipe gestures

## Goal

Players can directly drag and swipe the active Taboo card left (**Tabu** `-1`), up (**Pas** `0`), or right (**Corect** `+1`) with their finger or pointer while keeping all existing action buttons fully functional.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | Add Pointer Event drag handling (`onPointerDown`, `onPointerMove`, `onPointerUp`, `onPointerCancel`) with `touch-action: none` on the active `.tabooCard` in `ActiveRoundScreen` so dragging moves the card live with the finger/pointer (`translate3d` + subtle tilt). | Given an active round, when the player drags the card, then the card follows the pointer offset smoothly without scrolling the page. |
| R2 | Releasing a drag past the swipe threshold (`>= 80px` horizontally or `<= -70px` upward, determined by dominant axis) triggers the matching outcome via `handleOutcome`: swipe left → `"taboo"` (`-1` + rubber chicken sound + left exit), swipe up → `"pass"` (`0` + up exit), swipe right → `"correct"` (`+1` + right exit). | Given an active round, when the player swipes the card left, up, or right past the threshold, then `onOutcome` is called with `"taboo"`, `"pass"`, or `"correct"` respectively. |
| R3 | Releasing a drag below the threshold (or `pointercancel`) smoothly snaps the card back to center (`0, 0`) without triggering any outcome. | Given a small drag (`< 80px` horizontal and `> -70px` vertical), when the pointer is released, then `onOutcome` is not called and the card returns to center. |
| R4 | During **Ambele echipe** (`activeDieRule === "both_teams"`), swipe left (**Tabu**) and swipe up (**Pas**) remain active, while swipe right snaps back without scoring so players choose the winning team via the per-team `+1` buttons. | Given `activeDieRule === "both_teams"`, when the player swipes right past the threshold, then `onOutcome` is not called and the card snaps back. |
| R5 | Keep all existing action buttons (**Tabu**, **Pas**, **Corect**, and per-team `+1` buttons) and all 47 existing tests working unchanged, and add UI tests for left/up/right swipes, below-threshold snap-back, and `both_teams` right-swipe guard. | Given `npm test` runs, then all 47 existing tests and all new swipe-gesture tests pass. |

## Out of scope

- Swipe down gesture (ignored / snaps back).
- External gesture libraries (`@use-gesture/react`, `hammerjs`) — native Pointer Events only, 0 new dependencies.

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| Native Pointer Events (`onPointerDown`/`Move`/`Up`/`Cancel`) + `setPointerCapture` | Zero dependencies, unified touch + mouse + stylus support, tiny footprint | None | chosen |
| `@use-gesture/react` | Rich spring presets | Adds unnecessary runtime dependency | rejected |

## Constraints and assumptions

- `touch-action: none` on `.tabooCard` prevents mobile vertical/horizontal scroll from hijacking the swipe.
- Pure presentation/input enhancement inside `ActiveRoundScreen.jsx` and `ActiveRoundScreen.module.css`.

## Impact

- Code areas touched: `src/screens/ActiveRoundScreen.jsx`, `src/screens/ActiveRoundScreen.module.css`, `test/CardSwipeGestures.test.jsx` (new).
- Blast radius: low — additive pointer handlers alongside existing button `onClick` handlers.
- Increment budget: fits (~75 changed lines across 2 production files, 0 new runtime dependencies).

## Split and placeholders

- None.

## Follow-ups

- None.

## Open questions

- None
