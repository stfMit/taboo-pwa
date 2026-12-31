---
task: core-round-gameplay
artifact: review
round: 1
plan_version: 1
reviewed_commit: 4e8ed63
verdict: approved
---

# Code review: core-round-gameplay, round 1

## Reviewed

- `git diff main...4e8ed63` (`src/` & `test/`): 8 files, +758 / -39 lines
- build: `npm run build` succeeded (`dist/` built); test: 26 passed, 0 failed (8 test files); lint: no problems (0 errors, 0 warnings)

## Increments

| Increment | Commit | Plan step or finding | Notes |
| --- | --- | --- | --- |
| 1 | `12b53f2` | 1. Create pure round engine | Conforms (`JS-7`, `JS-8`, `TEST-2`); pure `startRound`, `applyCardOutcome`, `finishRound`, `advanceToNextTeam`, `formatTimer` |
| 2 | `d54d9de` | 2. Create `HandoffScreen` | Conforms (`REACT-9`, `UI-2`, `UI-3`); zero card data in DOM, preserves `SetupScreen.test.jsx` T7 |
| 3 | `a18e94f` | 3. Create `ActiveRoundScreen` | Conforms (`REACT-4`, `UI-2`, `UI-4`, `UI-8`); drift-corrected timer with `onTimeUpRef`, `finishedRef`, and `<= 10s` warning bar |
| 4 | `c069b32` | 4. Wire `App.jsx` and `RoundEndPlaceholder` | Conforms; removes `TD-game-setup-1`, adds `TD-core-round-gameplay-1`, persists `activeMatch` on team rotation |
| 5 | `b669d0d` | 5. Write `RoundGameplay` UI tests | Conforms (`TEST-3`, `TEST-5`); verifies card privacy, `+1/0/-1` scoring, fake-timer expiry, and persistence |

## Findings

None.

## Tech debt

- Every placeholder has a `TODO(<id>)` and a row in `tech-debt.md`: yes (`TD-core-round-gameplay-1` in `src/App.jsx`)
- Accepted as debt in this review: none

## Decision

Approved: continue with `task-testing`.
