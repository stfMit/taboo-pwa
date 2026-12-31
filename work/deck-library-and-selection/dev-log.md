---
task: deck-library-and-selection
artifact: dev-log
plan_version: 1
round: 1
status: done
---

# Development log: deck-library-and-selection

One entry per increment, in commit order: a plan step, or a fix in a fix round. The code review reads the increments one by one, so each entry says what the reviewer needs to know about its commit.

## Increment 1: 1-3. Deck engine, storage and match deck IDs

- Commit: `489dc4c` feat(decks): add deck library engine, storage and match deck ids
- Changes:
  - `src/engine/decks.js`: added pure `BASE_DECK_ID`, `BASE_DECK_NAME`, `createBaseDeck`, `createCustomDeck`, `deleteDeck`, `resetBaseDeck`, `combineSelectedDeckCards` (`ro-RO` word deduplication), and `filterCardsByWord`
  - `src/storage/storage.js`: added `STORAGE_KEYS.decks` (`taboo.v1.decks`), `loadDecks`, and `saveDecks` with schema/card validation and safe fallbacks
  - `src/engine/match.js`: persisted `selectedDeckIds` (default `["base"]`) in `MatchState.config`
  - `test/decks.test.js`: added unit tests (T1) covering R1, R3, R4, R5, R7
  - `test/match.test.js`: updated T2 deep-equality expectation to include `selectedDeckIds: ["base"]`
- Decisions: Updated `test/match.test.js` to assert the default `selectedDeckIds: ["base"]` explicitly.
- Tests: T1 (`test/decks.test.js`) and existing `test/match.test.js`.
- Review focus: `loadDecks` corruption fallback and `combineSelectedDeckCards` `ro-RO` deduplication.
- Deviation from the plan: None.

## Increment 2: 4. Pachete menu and searchable card grid

- Commit: `e2c1137` feat(decks): add Pachete menu and searchable card grid
- Changes:
  - `src/screens/HomeScreen.jsx`: added **Pachete** button (`onOpenDecks`)
  - `src/screens/DecksScreen.jsx`: added deck list with counts, create-deck form, delete custom deck, and reset base deck
  - `src/screens/DeckDetailScreen.jsx`: added 2-column card grid with `Caută cuvânt...` filter and filtered count (`N / M cărți`)
  - `src/screens/DecksScreen.module.css`: added mobile-first shared styles for both deck screens
  - `test/DecksScreen.test.jsx`: added UI tests (T2) for R2, R3, R4, R5
- Decisions: Incorporated critique suggestion to show `N / M cărți` while searching in `DeckDetailScreen`.
- Tests: T2 (`test/DecksScreen.test.jsx`).
- Review focus: Base deck protection (no delete button) and safe plain-text card rendering (`REACT-7`).
- Deviation from the plan: None.

## Increment 3: 5. Multi-deck selection in setup and match wiring

- Commit: `b89958b` feat(decks): add multi-deck selection in setup and match wiring
- Changes:
  - `src/screens/SetupScreen.jsx`: added **Pachete** multi-select chip group (default `["base"]`) and non-empty combined-card validation
  - `src/App.jsx`: wired `decks` state (`loadDecks`/`saveDecks`), `"decks"` and `"deckDetail"` screens, and active match card resolution from `selectedDeckIds`
  - `test/SetupScreen.test.jsx`: added T3 test for R6 blocking start when no non-empty deck is selected
- Decisions: Default `decks` prop on `SetupScreen` preserves backward compatibility for tests that render `SetupScreen` directly.
- Tests: T3 (`test/SetupScreen.test.jsx`) and T4 (`test/App.test.jsx`).
- Review focus: Active match resume fallback when `selectedDeckIds` is missing from older snapshots.
- Deviation from the plan: None.

## Commands

| Command | Result |
| --- | --- |
| test: `npm test` | 19 files, 56 passed, 0 failed |
| lint: `npm run lint` | no problems (`--max-warnings 0`) |
| build: `npm run build` | built in 950ms, PWA precache generated |

## Notes for testing

- Run `npm run preview`, tap **Pachete** on Home to create/delete custom decks, reset **Pachet de bază**, open a deck to search its 2-column card grid, and toggle decks in **Joc nou**.
