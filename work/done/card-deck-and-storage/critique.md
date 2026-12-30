---
task: card-deck-and-storage
artifact: critique
round: 1
plan_version: 1
verdict: approved
---

# Plan critique: card-deck-and-storage, round 1

## Checklist

| Check | Result | Notes |
| --- | --- | --- |
| Every requirement in `scope.md` is covered | pass | R1–R7 mapped across Steps 1–5 and T1–T6 |
| One logical increment; existing behavior keeps working | pass | Purely additive modules; existing `foundation.test.js` and `App.test.jsx` verified to exist and preserved |
| Within the increment budget (files, lines, dependencies) | pass | ~195 production JS lines across 3 files, 0 new runtime dependencies (`cards.ro.json` and tests excluded) |
| Testable: essential tests mapped to requirements, commands given | pass | T1–T7 map to R1–R7 + regression; `npm test`, `npm run lint`, `npm run build` listed |
| Concise: under about 200 lines, snippets only for critical parts | pass | 154 lines; 3 concise snippets for validator, draw/recycle, and `resolveStorage` |
| Follows `docs/standards/` (rule IDs) | pass | Cites `DATA-1..7`, `JS-2..10`, `TEST-2..7`, `UI-3` |
| Consistent with `docs/ARCHITECTURE.md` | pass | Matches `src/data/`, `src/engine/`, `src/storage/` layering (`D1`–`D3`); single-deck schema confirmed in `scope.md` |
| No over-engineering | pass | Plain JS functions, zero extra abstractions or runtime dependencies |
| Placeholders recorded, with what removes them | pass | 20 starter cards (`TODO(TD-card-deck-and-storage-1)`) removed by `in-app-rules-and-full-deck` |
| Snippets correct and secure | pass | Immutable updates, safe `localStorage` getter guard, clean 1-card and 2+-card recycle handling |
| Risks identified | pass | `ro-RO` case-folding and strict privacy-mode `localStorage` getter throws |

## Required changes

None.

## Suggestions

- In `test/deck.test.js` (T2), include a Romanian diacritic pair (for example `"Școală"` vs `"școală"`) in the case-insensitive taboo check to directly verify `toLocaleLowerCase("ro-RO")`.

## Decision

Approved: development can start.
