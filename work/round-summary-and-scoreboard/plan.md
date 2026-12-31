---
task: round-summary-and-scoreboard
artifact: plan
version: 1
scope_version: 1
answers_critique_round: 0
---

# Plan: Round summary, live scoreboard & match end

## Summary

Replace `RoundEndPlaceholder` (`TD-core-round-gameplay-1`) with `RoundSummaryScreen` supporting tap-to-correct outcomes and a live team scoreboard, add a compact live scoreboard to `HandoffScreen`, add equal-turn match-end detection (`rounds`, `score`, `time`) with `GameOverScreen` (winner or **Egalitate!**), and add **"Continuă jocul"** on `HomeScreen` when a saved active match exists in `localStorage`.

## Context

- `src/engine/round.js`: manages round events, `finishRound`, and `advanceToNextTeam`.
- `src/storage/storage.js`: exports `loadActiveMatch`, `saveActiveMatch`, and `clearActiveMatch`.
- `test/RoundGameplay.test.jsx` & `test/RuleDie.test.jsx`: expect `Timpul a expirat!`, `Corect: n` / `Pas: n` / `Tabu: n`, and **"Următoarea echipă"** on the summary screen (`TEST-7`).

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `src/engine/round.js` | modify | Add `cycleRoundEventOutcome`, `isMatchFinished`, `getMatchWinners`, `matchElapsedMs` accumulation, and `completeRoundSummary` (`JS-7`, `JS-8`) |
| 2 | `src/screens/RoundSummaryScreen.jsx` & `.module.css` | create | Post-round review with tap-to-correct outcome pills, live scoreboard, and **"Următoarea echipă"** / **"Vezi clasamentul final"** (`UI-2`, `UI-3`) |
| 3 | `src/screens/GameOverScreen.jsx` & `.module.css` | create | Final leaderboard, winner or **Egalitate!** heading, **"Joc nou"**, and **"Înapoi la început"** |
| 4 | `src/screens/HandoffScreen.jsx` & `.module.css` | modify | Display compact live team scoreboard between turns |
| 5 | `src/screens/HomeScreen.jsx` & `.module.css` | modify | Render **"Continuă jocul"** button when `hasSavedMatch` is `true` |
| 6 | `src/App.jsx` | modify | Wire `RoundSummaryScreen`, `GameOverScreen`, `clearActiveMatch` on game over, and `onResumeGame` on Home |
| 7 | `test/summary.test.js` | create | Pure unit tests for `cycleRoundEventOutcome`, `isMatchFinished` (`rounds`/`score`/`time`), and `getMatchWinners` (`TEST-2`) |
| 8 | `test/SummaryAndScoreboard.test.jsx` | create | RTL UI tests for tap-to-correct, live scoreboard, `GameOverScreen` (winner & tie), and Home resume (`TEST-3`, `TEST-5`) |

## Steps

### Step 1. Extend pure engine (`src/engine/round.js`)

- Update `finishRound(match)`: add `getRoundDurationSeconds(match) * 1000` to `matchElapsedMs`.
- Add `OUTCOME_CYCLE = { correct: "pass", pass: "taboo", taboo: "correct" }` and `cycleRoundEventOutcome(match, eventId)`:
  - Finds `event` in `match.currentRound.events`; computes `nextOutcome = OUTCOME_CYCLE[event.outcome]`.
  - Computes old and new `(teamId, delta)` pairs: for `outcome === "correct"`, team is `event.scoringTeamId ?? activeTeam.id` (`+1`); for `"taboo"`, team is `activeTeam.id` (`-1`); for `"pass"`, `0`.
  - Applies `-oldDelta` to `oldTeamId` and `+newDelta` to `newTeamId` immutably (`JS-8`).
- Add `isMatchFinished(match)`:
  - Only returns `true` at the end of an equal-turn cycle (`match.activeTeamIndex === match.teams.length - 1`).
  - `rounds`: `match.roundNumber >= match.config.endCondition.value`.
  - `score`: `match.teams.some((t) => t.score >= match.config.endCondition.value)`.
  - `time`: `match.matchElapsedMs >= match.config.endCondition.value * 60_000`.
- Add `completeRoundSummary(match)`: if `isMatchFinished(match)`, returns `{ ...match, phase: "gameover", currentRound: null }`; otherwise returns `advanceToNextTeam(match)`.
- Add `getMatchWinners(teams)`: sorts a copy descending by `score` and returns `{ sorted, winners, isTie: winners.length > 1 }`.

```javascript
export function isMatchFinished(match) {
  if (match.activeTeamIndex !== match.teams.length - 1) {
    return false;
  }
  const { type, value } = match.config.endCondition;
  if (type === "rounds") return match.roundNumber >= value;
  if (type === "score") return match.teams.some((t) => t.score >= value);
  if (type === "time") return match.matchElapsedMs >= value * 60_000;
  return false;
}
```

### Step 2. Create `RoundSummaryScreen` and `GameOverScreen`

- `RoundSummaryScreen({ match, onCycleOutcome, onContinue })`:
  - Renders `<h1>Timpul a expirat!</h1>`, stats (`Corect: n`, `Pas: n`, `Tabu: n`, net points), compact live team scoreboard (`match.teams`), scrollable list of `match.currentRound.events` (`key={event.id}`) each showing `event.word` and a `>= 48px` tap-to-correct button (`Corect +1` / `Pas 0` / `Tabu -1`), and primary button (**"Vezi clasamentul final"** if `isMatchFinished(match)` else **"Următoarea echipă"**).
- `GameOverScreen({ teams, onNewGame, onBackHome })`:
  - Calls `getMatchWinners(teams)`, renders `<h1>Egalitate!</h1>` or `<h1>Câștigător: {winners[0].name}</h1>`, sorted leaderboard, **"Joc nou"**, and **"Înapoi la început"**.

### Step 3. Update `HandoffScreen`, `HomeScreen`, and `App.jsx`

- `HandoffScreen`: add a compact `<ul aria-label="Clasament">` showing each team's color dot, name, and current score.
- `HomeScreen`: accept `hasSavedMatch` and `onResumeGame`; when `hasSavedMatch` is `true`, render **"Continuă jocul"** button (`min-height: var(--touch-target-min)`).
- `App.jsx`:
  - Remove `RoundEndPlaceholder` (`TD-core-round-gameplay-1`).
  - Pass `hasSavedMatch={Boolean(savedMatch && savedMatch.phase !== "gameover")}` and `onResumeGame` to `HomeScreen` (loading from `loadActiveMatch()`).
  - In `handleContinueSummary`: compute `next = completeRoundSummary(activeMatch)`; if `next.phase === "gameover"`, call `clearActiveMatch()`; else `saveActiveMatch(next)`; set `activeMatch(next)`.
  - Wire `RoundSummaryScreen` (`phase === "summary"`) and `GameOverScreen` (`phase === "gameover"`).

### Step 4. Write tests (`test/summary.test.js`, `test/SummaryAndScoreboard.test.jsx`)

Run `npm test && npm run lint && npm run build`.

## Interfaces and data

- `src/engine/round.js`: `cycleRoundEventOutcome(match, eventId)`, `isMatchFinished(match)`, `completeRoundSummary(match)`, `getMatchWinners(teams)`.
- `RoundSummaryScreen({ match, onCycleOutcome, onContinue })`
- `GameOverScreen({ teams, onNewGame, onBackHome })`
- `HomeScreen({ onStartNewGame, hasSavedMatch, onResumeGame })`
- New runtime dependencies: none.

## Tests

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | Existing 10 test files | All 31 existing tests keep passing unchanged | R1–R6 | existing |
| T2 | `test/summary.test.js` | `cycleRoundEventOutcome` cycles `correct`→`pass`→`taboo`→`correct` and updates scores immutably (including `scoringTeamId`) | R1 | new |
| T3 | `test/summary.test.js` | `isMatchFinished` enforces equal turns and triggers for `rounds`, `score`, and `time`; `getMatchWinners` handles single winner and tie | R1, R4 | new |
| T4 | `test/SummaryAndScoreboard.test.jsx` | Tapping a card outcome on `RoundSummaryScreen` updates outcome and live scoreboard immediately; `HandoffScreen` shows live scoreboard | R2, R3 | new |
| T5 | `test/SummaryAndScoreboard.test.jsx` | Completing final round transitions to `GameOverScreen` (winner & tie), clears `activeMatch` from `localStorage` | R4, R5 | new |
| T6 | `test/SummaryAndScoreboard.test.jsx` | `HomeScreen` shows **"Continuă jocul"** when a saved match exists and resumes it on click | R6 | new |

Commands: `npm test`, `npm run lint`, `npm run build`.

## Placeholders and tech debt

- Resolves `TD-core-round-gameplay-1` (`RoundEndPlaceholder`). None introduced.

## Size

- Production code: about 285 changed lines in 9 files; new runtime dependencies: none.
- Increment budget: fits (limit: 300 lines, 10 files, 1 runtime dependency).

## Risks

- Existing `test/App.test.jsx` T4 tabs once on Home expecting `"Joc nou"` to have focus: mitigated because `localStorage` is empty in `App.test.jsx`, so **"Continuă jocul"** is not rendered (and even when rendered, placing **"Joc nou"** first keeps focus order identical).
