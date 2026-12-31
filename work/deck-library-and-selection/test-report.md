---
task: deck-library-and-selection
artifact: test-report
round: 1
tested_commit: a754d42
verdict: pass
---

# Test report: deck-library-and-selection, round 1

## Environment

- Node.js `v24.17.0`, npm `11.13.0`, Linux `6.18.33.1-microsoft-standard-WSL2`, browser `localStorage` (jsdom in Vitest) + Vite preview server

## Automated tests

- Test suite (`npm test`), lint (`npm run lint`), and build (`npm run build`) on reviewed commit `ebe8b34` (unchanged code at `a754d42`): 56 passed, 0 failed, 0 skipped across 19 test files; 0 lint warnings; production PWA build succeeded.

| Plan test | Exists | Result |
| --- | --- | --- |
| T1 (`test/decks.test.js`) | yes | pass |
| T2 (`test/DecksScreen.test.jsx`) | yes | pass |
| T3 (`test/SetupScreen.test.jsx`) | yes | pass |
| T4 (`test/App.test.jsx`) | yes | pass |

## Acceptance criteria

| Requirement | Verified by | Result |
| --- | --- | --- |
| R1 (`taboo.v1.decks` seeded with **Pachet de bază**, safe fallback) | T1, E1 | pass |
| R2 (**Pachete** button on Home -> `DecksScreen` with counts and **Înapoi**) | T2 | pass |
| R3 (Create unique custom deck, delete custom deck, base protected) | T1, T2, E1 | pass |
| R4 (**Resetează la implicit** restores bundled base cards) | T1, E1 | pass |
| R5 (`DeckDetailScreen` searchable 2-column card grid) | T1, T2, E1 | pass |
| R6 (`SetupScreen` multi-deck selector blocking empty selection) | T3 | pass |
| R7 (Combined deduplicated `ro-RO` draw pile + `selectedDeckIds` persisted) | T1, T4, E1 | pass |

## Exploratory checks

| ID | Action | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| E1 | Run `src/engine/decks.js` against full bundled `src/data/cards.ro.json` (480 cards): create custom deck with 1 duplicate + 1 new card, combine, filter `"ceas"`, attempt delete base/custom, reset base | 480 base cards, 481 combined deduplicated, 1 filtered, base protected, custom deleted, reset restores 480 | `bundledCount: 480`, `combinedCount: 481`, `filteredCeas: 1`, `afterDeleteBase: 2`, `afterDeleteCustom: 1`, `resetCount: 480` | pass |
| E2 | Serve `dist/` with `vite preview` on port 4179 and request `/` | HTTP 200 with `<div id="root">` | `PREVIEW_OK`, server stopped and temp log removed | pass |

## Failures

| ID | Description | Steps to reproduce | Severity |
| --- | --- | --- | --- |
| None | | | |

## Known issues to record

| Description | Severity |
| --- | --- |
| None | |

## Decision

pass: continue with task-gitops.
