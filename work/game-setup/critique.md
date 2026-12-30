---
task: game-setup
artifact: critique
round: 1
plan_version: 1
verdict: approved
---

# Plan critique: game-setup, round 1

## Checklist

| Check | Result | Notes |
| --- | --- | --- |
| Every requirement in `scope.md` is covered | pass | R1–R7 mapped across Steps 1–4 and Tests T1–T7 |
| One logical increment; existing behavior keeps working | pass | Preserves `App.test.jsx` (T2–T4) heading and `"Înapoi"` first-focus order (`TEST-7`) |
| Within the increment budget (files, lines, dependencies) | pass | ~240 production lines across 5 files, 0 new runtime dependencies (budget: 300 / 10 / 1) |
| Testable: essential tests mapped to requirements, commands given | pass | 7 essential tests (T1 existing, T2–T7 new); `npm test`, `npm run lint`, `npm run build` listed |
| Concise: under about 200 lines, snippets only for critical parts | pass | 143 lines; single snippet for `createMatch` |
| Follows `docs/standards/` (rule IDs) | pass | Cites `JS-7`, `JS-8`, `REACT-1/2/3/6/10`, `UI-1/2/3/7/8`, `TEST-2/3/7` |
| Consistent with `docs/ARCHITECTURE.md` | pass | Pure engine in `src/engine/match.js`, screen in `src/screens/`, unified deck (D9), `storage.js` adapter |
| No over-engineering | pass | Native React `useState`, no extra form library or router |
| Placeholders recorded, with what removes them | pass | `HandoffPlaceholder` (`TD-game-setup-1`) recorded, removed by `core-round-gameplay` |
| Snippets correct and secure | pass | `createMatch` validates inputs, avoids mutation, passes deterministic `rng` to `shuffleDeck` |
| Risks identified | pass | `App.test.jsx` tab order and 4-team color collision both addressed |

## Required changes

None.

## Suggestions

- In `App.jsx`, compute `initialRoundSeconds` from `loadSettings().defaultRoundSeconds` when rendering `SetupScreen` (or when navigating to `"setup"`) so a newly saved duration is picked up if the player returns to Home and starts another game in the same session.

## Decision

Approved: development can start.
