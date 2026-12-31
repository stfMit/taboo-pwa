---
task: round-pause-menu
artifact: pr
branch: round-pause-menu
base: main
updated_commit: none
pr: https://github.com/stfMit/task-api/pull/10
---

# feat(round): add corner pause button and pause menu with restart and exit

## Summary

Adds a corner **Pauză** button (`⏸`) on `ActiveRoundScreen` that freezes the countdown timer (`PWA-4`), hides the active Taboo card from the DOM (`REACT-9`), and opens a Romanian pause menu with **Continuă runda** (resumes from exact remaining time), **Reia runda de la început** (reverts in-round scores and returns to `HandoffScreen` for the same team), and **Meniu principal** (reverts in-round scores, saves clean `"handoff"` state, and returns to `HomeScreen`).

## Changes

- `src/engine/round.js`: added pure `restartCurrentRound(match)` reverting current-round score changes (including `scoringTeamId`) and returning to `"handoff"` for the same team.
- `src/screens/ActiveRoundScreen.jsx` & `.module.css`: added corner **Pauză** button (`>= 48px`), `isPaused` + `remainingMsRef` freeze/resume, card privacy while paused, and Romanian pause dialog.
- `src/App.jsx`: wired `handleRestartRound` and `handleExitFromRound` with `saveActiveMatch`.
- `test/PauseMenu.test.jsx`: added tests for `restartCurrentRound`, timer freeze/resume, card privacy, restart, and exit; all 44 existing tests pass unchanged.

## How to test

```bash
npm ci
npm test
npm run lint
npm run build
```

Manual check: run `npm run preview`, start a round, tap **⏸** in the top-right corner, and verify **Continuă runda**, **Reia runda de la început**, and **Meniu principal**.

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
