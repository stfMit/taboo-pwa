---
task: card-3d-and-swipe-animations
artifact: scope
version: 1
status: confirmed
branch: card-3d-and-swipe-animations
roadmap_item: new
---

# Scope: 3D playing-card styling & directional swipe animations

## Goal

Give Taboo cards on `ActiveRoundScreen` a tactile 3D playing-card appearance sitting atop a physical deck stack, and animate each answered card swiping away left (**Tabu**), right (**Corect**), or up (**Pas**) while the next card rises smoothly from the stack without ever blocking rapid taps.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | Style the Taboo card on `ActiveRoundScreen` as a 3D playing card with a crisp card frame, inner border/header band tinted with the active team's color, subtle 3D perspective/elevation shadow, corner suit/index emblem (`T`), and 2 layered deck cards peeking beneath it. | Given `ActiveRoundScreen` renders, then the active card displays the target word, 5 taboo words, and 3D playing-card deck stack styling using `tokens.css` with WCAG AA contrast. |
| R2 | When the player taps **Tabu (`-1`)**, **Pas (`0`)**, or **Corect (`+1`)** (or any team `+1` button on **Ambele echipe**), render the outgoing card briefly (~220ms) animating off-screen in the matching direction (`left` for `taboo`, `up` for `pass`, `right` for `correct`) with a subtle color tint/tilt while the new card immediately mounts and animates in from the deck stack. | Given an active round, when the player taps **Tabu**, **Pas**, or **Corect**, then the outgoing card gets the `exit-left`, `exit-up`, or `exit-right` animation state while the next card is immediately interactive. |
| R3 | Rapid consecutive taps never block or drop outcomes: tapping again while an outgoing card is still animating immediately replaces the outgoing card animation and advances the game state without delay. | Given the player taps **Corect** twice within 50ms, then both outcomes are recorded immediately and the third card is displayed. |
| R4 | Respect `@media (prefers-reduced-motion: reduce)` by disabling card swipe/enter keyframe motion for users who prefer reduced motion. | Given `ActiveRoundScreen.module.css`, then a `@media (prefers-reduced-motion: reduce)` rule disables the card transition/keyframe animations. |
| R5 | Keep all 38 existing tests passing and add unit/UI tests verifying outgoing swipe direction (`taboo` → left, `pass` → up, `correct` → right) and non-blocking rapid taps. | Given `npm test` runs, then all existing tests and new card animation tests pass. |

## Out of scope

- Touch-drag / gesture swiping (buttons remain the primary input for single-phone supervisor ergonomics).
- 3D WebGL/Canvas libraries or external animation packages (pure CSS Modules + React state only, 0 new dependencies).

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| Pure CSS keyframes (`transform` + `opacity`) + lightweight outgoing-card snapshot in `ActiveRoundScreen` | Zero dependencies, 60fps GPU-composited, never blocks rapid taps, respects `prefers-reduced-motion` | None | chosen |
| Framer Motion / React Spring | Spring physics | Adds heavy runtime dependency outside increment budget | rejected |

## Constraints and assumptions

- Pure CSS Modules (`src/screens/ActiveRoundScreen.module.css`) using existing `src/styles/tokens.css` variables (`UI-7`).
- Outgoing card overlay uses `pointer-events: none` and `aria-hidden="true"` so it never intercepts taps or confuses screen readers / RTL queries (`TEST-3`, `UI-5`).

## Impact

- Code areas touched: `src/screens/ActiveRoundScreen.jsx`, `src/screens/ActiveRoundScreen.module.css`, `test/CardAnimations.test.jsx` (new).
- Blast radius: low — purely visual/presentation enhancement inside `ActiveRoundScreen`; zero engine or storage changes.
- Increment budget: fits (~130 changed lines across 2 production files, 0 new runtime dependencies).

## Split and placeholders

- None.

## Follow-ups

- None.

## Open questions

- None
