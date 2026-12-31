---
task: card-3d-and-swipe-animations
artifact: dev-log
plan_version: 1
round: 1
status: done
---

# Development log: card-3d-and-swipe-animations

## Increment 1: 1 & 2. 3D playing-card styling and directional swipe animations

- Commit: `0a5b6d9` feat(ui): add 3D playing-card deck styling and directional swipe animations
- Changes:
  - `src/screens/ActiveRoundScreen.jsx`: extracted `CardFace` subcomponent, added 2-layer deck stack behind the active card (`key={card.id}`), and added `outgoing` card overlay (`aria-hidden="true"`, `pointer-events: none`, `data-swipe-direction`) with timeout cleanup (`REACT-4`).
  - `src/screens/ActiveRoundScreen.module.css`: added 3D playing-card frame, team-colored header band, corner `T` indices, elevation shadows, `cardEnter`/`swipeLeft`/`swipeRight`/`swipeUp` keyframes, and `@media (prefers-reduced-motion: reduce)`.
- Decisions: used `CardFace` helper so active and outgoing cards render identically while keeping `<h1>` and `aria-label="Cuvinte tabu"` strictly on the active card (`TEST-7`).
- Tests: covered by T1–T4 in Increment 2.
- Review focus: `exitTimerRef` cleanup on unmount and rapid-tap timer replacement.
- Deviation from the plan: combined Steps 1 and 2 into one UI commit since JSX and CSS Module classes are coupled.

## Increment 2: 3. Add `CardAnimations` tests

- Commit: `ed39430` test(ui): add card swipe animation and reduced-motion tests
- Changes:
  - `test/CardAnimations.test.jsx`: added T2 (`left`/`up`/`right` outgoing directions), T3 (non-blocking rapid taps), and T4 (`prefers-reduced-motion` CSS rule).
- Decisions: none.
- Tests: T2, T3, T4 (plus all 38 existing tests).
- Review focus: non-blocking rapid tap verification.
- Deviation from the plan: none.

## Commands

| Command | Result |
| --- | --- |
| test: `npm test` | 41 passed, 0 failed (14 test files) |
| lint: `npm run lint` | no problems (0 errors, 0 warnings) |
| build: `npm run build` | succeeded (`dist/` built in 693ms) |

## Notes for testing

- Open `http://localhost:5173/` (live via HMR!) and play a round: verify the 3D playing-card deck stack, team-colored header band, corner `T` indices, and swipe animations (**Tabu** → left, **Pas** → up, **Corect** → right).
