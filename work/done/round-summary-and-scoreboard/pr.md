---
task: round-summary-and-scoreboard
artifact: pr
branch: round-summary-and-scoreboard
base: main
updated_commit: none
pr: https://github.com/stfMit/task-api/pull/6
---

# feat(round-summary-and-scoreboard): post-round tap-to-correct review, live scoreboard, game over & resume

## Summary

Replaces `RoundEndPlaceholder` (`TD-core-round-gameplay-1`) with `RoundSummaryScreen` supporting tap-to-correct outcomes and a live team scoreboard, adds a compact live scoreboard to `HandoffScreen`, implements equal-turn match-end detection (`rounds`, `score`, `time`) with `GameOverScreen` (winner or **Egalitate!**), and adds **"Continuă jocul"** on `HomeScreen` when a saved active match exists in `localStorage`.

## Changes

- `src/engine/round.js`: added `cycleRoundEventOutcome`, equal-turn `isMatchFinished`, `completeRoundSummary`, `getMatchWinners`, and `matchElapsedMs` accumulation on `finishRound`.
- `src/screens/RoundSummaryScreen.jsx` & `.module.css`: post-round card review with tap-to-correct outcome pills (`Corect +1` / `Pas 0` / `Tabu -1`), live scoreboard, and **"Următoarea echipă"** / **"Vezi clasamentul final"**.
- `src/screens/GameOverScreen.jsx` & `.module.css`: final sorted leaderboard, winner (**Câștigător: \<team\>**) or **Egalitate!** heading, **"Joc nou"**, and **"Înapoi la început"**.
- `src/screens/HandoffScreen.jsx` & `.module.css`: added compact live team scoreboard.
- `src/screens/HomeScreen.jsx` & `.module.css`: added **"Continuă jocul"** button when a saved match exists.
- `src/App.jsx`: wired `RoundSummaryScreen`, `GameOverScreen`, `clearActiveMatch` on game over, and `handleResumeGame` on Home.
- `test/summary.test.js` & `test/SummaryAndScoreboard.test.jsx`: unit and RTL tests (T2–T6); all 31 existing tests pass unchanged.

## How to test

```bash
npm ci
npm test
npm run lint
npm run build
```

Manual check: run `npm run preview`, play a round, tap cards on `RoundSummaryScreen` to cycle outcomes and watch the live scoreboard update, finish the final round to see `GameOverScreen` (winner or **Egalitate!**), and return to Home mid-match to verify **"Continuă jocul"**.

## Quality gates

| Gate | Task file | Result |
| --- | --- | --- |
| Plan critique | `critique.md`, round 1 | approved |
| Code review | `review.md`, round 1 | approved |
| Tests | `test-report.md`, round 1 | pass |

## Tech debt

- Resolves `TD-core-round-gameplay-1` (`RoundEndPlaceholder`). None introduced.

## Follow-ups

- None
