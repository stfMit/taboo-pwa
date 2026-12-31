---
task: round-pause-menu
artifact: dev-log
plan_version: 1
round: 1
status: done
---

# Development log: round-pause-menu

## Increment 1: 1, 2 & 3. `restartCurrentRound`, corner pause button, pause menu, and `App.jsx` wiring

- Commit: `faa873c` feat(round): add corner pause button and pause menu with restart and exit
- Changes:
  - `src/engine/round.js`: added pure `restartCurrentRound(match)` reverting current round score deltas (including `scoringTeamId`) and returning to `"handoff"` for the same team.
  - `src/screens/ActiveRoundScreen.jsx` & `.module.css`: added corner **Pauză** button (`>= 48px`), `isPaused` + `remainingMsRef` freeze/resume (`PWA-4`), card privacy while paused (`REACT-9`), and Romanian pause dialog (**Continuă runda**, **Reia runda de la început**, **Meniu principal**).
  - `src/App.jsx`: wired `handleRestartRound` and `handleExitFromRound`, persisting clean `"handoff"` state via `saveActiveMatch`.
- Decisions: kept `remainingMsRef` synchronized on every tick so pausing and resuming never loses or resets elapsed time.
- Tests: covered by T2–T4 in Increment 2.
- Review focus: `remainingMsRef` resume math (`PWA-4`), card hidden from DOM while paused (`REACT-9`), and score revert accuracy in `restartCurrentRound`.
- Deviation from the plan: combined Steps 1–3 into one cohesive feature commit.

## Increment 2: 4. Add `PauseMenu` tests

- Commit: `837d2a8` test(round): add pause menu, timer freeze/resume and restart tests
- Changes:
  - `test/PauseMenu.test.jsx`: added T2 (`restartCurrentRound`), T3 (timer freeze/resume + card privacy), and T4 (restart to `HandoffScreen` + exit to `HomeScreen` with persisted resume).
- Decisions: none.
- Tests: T2, T3, T4 (plus all 44 existing tests).
- Review focus: fake timer cleanup in `afterEach`.
- Deviation from the plan: none.

## Commands

| Command | Result |
| --- | --- |
| test: `npm test` | 47 passed, 0 failed (16 test files) |
| lint: `npm run lint` | no problems (0 errors, 0 warnings) |
| build: `npm run build` | succeeded (`dist/` built in 704ms) |

## Notes for testing

- Open `http://localhost:5173/` (live via HMR!), start a round, tap **⏸** in the top-right corner, and test **Continuă runda**, **Reia runda de la început**, and **Meniu principal**.
