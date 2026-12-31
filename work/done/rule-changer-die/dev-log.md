---
task: rule-changer-die
artifact: dev-log
plan_version: 1
round: 1
status: done
---

# Development log: rule-changer-die

## Increment 1: 1 & 2. Pure die module and match/round engine updates

- Commit: `ea5bdb4` feat(engine): add rule-changer die and multi-team round scoring
- Changes:
  - `src/engine/die.js`: added `DIE_FACES` (all 5 official Romanian faces), `getDieFace`, and `rollRuleDie(rng)`.
  - `src/engine/match.js`: added `config.useRuleDie` (default `true`) and `activeDieRule: "standard"` to `createMatch`.
  - `src/engine/round.js`: added `setActiveDieRule`, `getRoundDurationSeconds`, `scoringTeamId` support in `applyCardOutcome`, and reset `activeDieRule` in `advanceToNextTeam`.
  - `test/match.test.js`: updated T2 expected `MatchState` for `useRuleDie: true` and `activeDieRule: "standard"` (`TEST-7`).
  - `test/die.test.js`: added T2 and T3.
- Decisions: kept `scoringTeamId` optional in `applyCardOutcome` so existing standard-round callers remain backward compatible.
- Tests: T2 (`rollRuleDie` 5 faces + `double_time` 2× duration), T3 (`scoringTeamId` `+1` with `0` penalty to others + reset on `advanceToNextTeam`).
- Review focus: immutability of team score updates and phase guard in `setActiveDieRule`.
- Deviation from the plan: combined Steps 1 and 2 into one cohesive engine commit so `match.test.js` and `die.test.js` stay green together.

## Increment 2: 3. UI screens and App wiring

- Commit: `24bfaab` feat(ui): add rule-changer die toggle, roll UI, banner and per-team scoring
- Changes:
  - `src/screens/SetupScreen.jsx`: added **Zar reguli** (`Activat` / `Dezactivat`, default `Activat`).
  - `src/screens/HandoffScreen.jsx` & `.module.css`: added **Aruncă zarul** and rolled rule box when `useRuleDie` is `true`, plus live `getRoundDurationSeconds` display.
  - `src/screens/ActiveRoundScreen.jsx` & `.module.css`: added `role="status"` active-rule banner for non-standard faces and per-team `+1` buttons (with **Tabu**/**Pas** row) on `both_teams`.
  - `src/App.jsx`: wired `handleRollDie`, `getRoundDurationSeconds`, `teams`, `activeDieRule`, and `scoringTeamId`.
- Decisions: none.
- Tests: covered by T4–T6 in Increment 3.
- Review focus: `REACT-9` card privacy on `HandoffScreen` and `UI-2`/`UI-8` touch targets on per-team buttons.
- Deviation from the plan: none.

## Increment 3: 4. RuleDie UI tests

- Commit: `2630356` test(ui): add rule-changer die flow tests
- Changes:
  - `test/RuleDie.test.jsx`: added T4 (die disabled hides UI; enabled rolls without leaking cards), T5 (`double_time` doubles timer and shows banner), and T6 (`both_teams` renders one `+1` button per team and awards `+1` without deducting other teams).
- Decisions: mocked `Math.random` with `vi.spyOn` and restored in `afterEach`.
- Tests: T4, T5, T6.
- Review focus: deterministic mocking and `localStorage` persistence check.
- Deviation from the plan: none.

## Commands

| Command | Result |
| --- | --- |
| test: `npm test` | 31 passed, 0 failed (10 test files) |
| lint: `npm run lint` | no problems (0 errors, 0 warnings) |
| build: `npm run build` | succeeded (`dist/` built in 607ms) |

## Notes for testing

- Preview at `http://localhost:5173/` (or `npm run preview`): toggle **Zar reguli** off to verify the die is hidden on `HandoffScreen`; toggle it on, tap **Aruncă zarul** until **Timp dublu** (2× timer) and **Ambele echipe** (one `+1` button per team, no point loss) appear, and verify the active-rule banner during play.
