---
task: round-summary-and-scoreboard
artifact: scope
version: 1
status: confirmed
branch: round-summary-and-scoreboard
roadmap_item: round-summary-and-scoreboard
---

# Scope: Round summary, live scoreboard & match end

## Goal

Players can review and tap-to-correct played cards after each round, see a live team scoreboard on handoff and summary screens, finish the match with a Romanian winner/tie screen once the configured end condition is met, and resume an in-progress match from the Home screen.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | Implement pure helpers in `src/engine/round.js`: `cycleRoundEventOutcome(match, eventId)` (cycles `correct` → `pass` → `taboo` → `correct` and adjusts team score deltas immutably), `isMatchFinished(match)` (checks end condition at the end of a full equal-turn cycle: `rounds`, `score`, or `time` using `matchElapsedMs`), and `getMatchWinners(teams)` (returns highest-scoring team(s) sorted descending). | Given a match in `"summary"` phase, when `cycleRoundEventOutcome` is called, then the event outcome and affected team's score update immutably; when `isMatchFinished` is checked after an equal-turn cycle meeting `rounds`, `score`, or `time`, it returns `true`. |
| R2 | Replace `RoundEndPlaceholder` (`TD-core-round-gameplay-1`) with `RoundSummaryScreen` displaying the active team, round net points, live team scoreboard, each played card with a tap-to-correct outcome button (`Corect +1` / `Pas 0` / `Tabu -1`), and **"Continuă"** (or **"Vezi clasamentul final"** when match ends). | Given a finished round with played cards, when the user taps a card's outcome button on `RoundSummaryScreen`, then its outcome cycles and the live scoreboard updates immediately. |
| R3 | Show a compact live team scoreboard (team names, color badges, scores) on `HandoffScreen` so players can track standings between turns. | Given a match in `"handoff"` phase, when `HandoffScreen` renders, then every team's name and current score are displayed. |
| R4 | Track `matchElapsedMs` across finished rounds (adding `getRoundDurationSeconds(match) * 1000` on `finishRound`) and transition to `"gameover"` (`GameOverScreen`) when `isMatchFinished` is `true` on completing a round summary. | Given a match whose end condition is met after equal turns for all teams, when the user confirms `RoundSummaryScreen`, then `GameOverScreen` renders. |
| R5 | Implement `GameOverScreen` showing the winning team (**Câștigător: <team>**) or **Egalitate!** when tied, the final sorted leaderboard, **"Joc nou"** (to Setup), and **"Înapoi la început"** (to Home), clearing `taboo.v1.activeMatch` from `localStorage`. | Given `"gameover"` phase, when `GameOverScreen` renders, then the winner (or **Egalitate!**) and final sorted scores are shown, and `loadActiveMatch()` returns `null`. |
| R6 | On `HomeScreen`, when `loadActiveMatch()` returns a resumable match (`phase !== "gameover"`), show a **"Continuă jocul"** button that resumes the saved match directly. | Given a saved active match exists in `localStorage`, when `HomeScreen` renders and the user taps **"Continuă jocul"**, then the saved match resumes at its persisted phase. |

## Out of scope

- Sudden-death tie-breaker rounds (explicitly excluded; ties end as **Egalitate!**).
- In-app Romanian rulebook and expanded 200+ card library (`in-app-rules-and-full-deck`).
- PWA manifest, icons, and offline Service Worker (`pwa-offline-support`).

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| Pure score-delta recalculation on `cycleRoundEventOutcome` | Exact, instant, zero extra state duplication (`REACT-3`) | None | chosen |
| Full match replay from event history | Pure | Over-engineered for current per-round event model | rejected |

## Constraints and assumptions

- React `19.3.1`, Vite `8.4.6`, plain JavaScript (ES Modules), CSS Modules + `src/styles/tokens.css`.
- Existing `test/App.test.jsx` T2–T4 run with empty `localStorage`, so **"Continuă jocul"** only renders when a saved match exists (`TEST-7`).
- All interactive buttons meet `>= 48px` touch targets (`UI-2`) with Romanian copy and proper diacritics (`UI-3`).

## Impact

- Code areas touched: `src/engine/round.js`, `src/screens/RoundSummaryScreen.jsx` & `.module.css` (new), `src/screens/GameOverScreen.jsx` & `.module.css` (new), `src/screens/HandoffScreen.jsx` & `.module.css`, `src/screens/HomeScreen.jsx` & `.module.css`, `src/App.jsx`, plus tests in `test/`.
- Blast radius: medium — completes the full match lifecycle (`Home` → `Setup` → `Handoff` → `Round` → `Summary` → `GameOver` + `Resume`) and removes `TD-core-round-gameplay-1`.
- Increment budget: fits (~270–295 changed lines of production code across 9 files, 0 new runtime dependencies).

## Split and placeholders

- Removes `TD-core-round-gameplay-1` (`RoundEndPlaceholder`). No new placeholders introduced.

## Follow-ups

- None.

## Open questions

- None
