---
task: core-round-gameplay
artifact: critique
round: 1
plan_version: 1
verdict: approved
---

# Plan critique: core-round-gameplay, round 1

## Checklist

| Check | Result | Notes |
| --- | --- | --- |
| Every requirement in `scope.md` is covered | pass | R1–R6 mapped across Steps 1–5 and Tests T1–T6 |
| One logical increment; existing behavior keeps working | pass | Preserves `SetupScreen.test.jsx` T7 heading, duration text, and `"Înapoi la început"` (`TEST-7`) |
| Within the increment budget (files, lines, dependencies) | pass | ~285 production lines across 6 files, 0 new runtime dependencies (budget: 300 / 10 / 1) |
| Testable: essential tests mapped to requirements, commands given | pass | 6 essential tests (T1 existing, T2–T6 new); `npm test`, `npm run lint`, `npm run build` listed |
| Concise: under about 200 lines, snippets only for critical parts | pass | 142 lines; single 20-line snippet for `applyCardOutcome` |
| Follows `docs/standards/` (rule IDs) | pass | Cites `JS-7/8`, `REACT-4/7/9/10`, `UI-1/2/3/4/7/8`, `TEST-2/3/5/7` |
| Consistent with `docs/ARCHITECTURE.md` | pass | Pure engine in `src/engine/round.js`, screens in `src/screens/`, reuses `drawNextCard` and `saveActiveMatch` |
| No over-engineering | pass | No pause overlay, no Web Worker, no premature audio/die hooks |
| Placeholders recorded, with what removes them | pass | `RoundEndPlaceholder` (`TD-core-round-gameplay-1`) recorded, removed by `round-summary-and-scoreboard` |
| Snippets correct and secure | pass | `applyCardOutcome` guards phase/card, validates outcome, updates immutably |
| Risks identified | pass | `vi.useFakeTimers()` + `userEvent` and double-firing `onTimeUp` both mitigated |

## Required changes

None.

## Suggestions

- In `ActiveRoundScreen`, store `onTimeUp` in a ref (`onTimeUpRef.current = onTimeUp`) or pass a stable `useCallback` from `App.jsx` so the countdown `useEffect` does not recreate its interval when `App` re-renders on card taps.

## Decision

Approved: development can start.
