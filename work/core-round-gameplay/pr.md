---
task: core-round-gameplay
artifact: pr
branch: core-round-gameplay
base: main
updated_commit: none
pr: https://github.com/stfMit/task-api/pull/4
---

# feat(core-round-gameplay): pass-the-phone handoff, active round screen and pure round engine

## Summary

Replaces `HandoffPlaceholder` (`TD-game-setup-1`) with a card-hiding Romanian `HandoffScreen`, adds a pure round-transition engine (`src/engine/round.js`), implements `ActiveRoundScreen` with a drift-corrected `MM:SS` countdown timer, linear warning progress bar, Taboo card display, and **Corect** (`+1`) / **Pas** (`0`) / **Tabu** (`-1`) controls, and adds a minimal Romanian `RoundEndPlaceholder` (`TD-core-round-gameplay-1`) that rotates to the next team and persists `activeMatch`.

## Changes

- `src/engine/round.js`: pure `startRound`, `applyCardOutcome` (`+1` / `0` / `-1`), `finishRound`, `advanceToNextTeam`, `formatTimer`, and `summarizeRoundEvents`.
- `src/screens/HandoffScreen.jsx` & `src/screens/HandoffScreen.module.css`: Romanian pass-the-phone handoff screen hiding all card text (`REACT-9`) with active team badge, round number, supervisor reminder, and **"Începe runda"**.
- `src/screens/ActiveRoundScreen.jsx` & `src/screens/ActiveRoundScreen.module.css`: drift-corrected `setInterval` + `Date.now()` countdown (`MM:SS` + `<= 10s` warning progress bar), Taboo card (target word + 5 taboo words), and `56px+` **Tabu**, **Pas**, **Corect** controls.
- `src/App.jsx`: wired `HandoffScreen`, `ActiveRoundScreen`, and `RoundEndPlaceholder` (`TD-core-round-gameplay-1`) with `saveActiveMatch` persistence on team rotation.
- `test/round.test.js` & `test/RoundGameplay.test.jsx`: added unit and RTL gameplay flow tests (T2–T6); existing `test/App.test.jsx` and `test/SetupScreen.test.jsx` (T1) pass unchanged.

## How to test

```bash
npm ci
npm test
npm run lint
npm run build
```

Manual check: run `npm run preview`, open in mobile portrait (`390x844`), start a match, verify `HandoffScreen` hides cards, tap **Începe runda**, verify `MM:SS` countdown and progress bar, tap **Corect**, **Pas**, and **Tabu**, let the timer expire to see the Romanian round-end summary, and tap **Următoarea echipă** to rotate to Team 2.

## Quality gates

| Gate | Task file | Result |
| --- | --- | --- |
| Plan critique | `critique.md`, round 1 | approved |
| Code review | `review.md`, round 1 | approved |
| Tests | `test-report.md`, round 1 | pass |

## Tech debt

- `TD-core-round-gameplay-1`: `RoundEndPlaceholder` in `src/App.jsx` shows basic round counts and next-team rotation until post-round card correction, live scoreboard, and match-end detection are built (removed by `round-summary-and-scoreboard`).

## Follow-ups

- `round-summary-and-scoreboard`: replace `RoundEndPlaceholder` (`TD-core-round-gameplay-1`) with post-round card correction, live scoreboard, and match-end winner screen.
