---
task: deck-library-and-selection
artifact: pr
branch: deck-library-and-selection
base: main
updated_commit: none
pr: https://github.com/stfMit/taboo-pwa/pull/12
---

# feat(decks): add local deck library, Pachete menu and match deck selection

## Summary

Adds a local Taboo card-deck library (`taboo.v1.decks`) with the bundled ~480 Romanian cards as **Pachet de bază**, a **Pachete** menu to create/delete custom decks and reset the base deck, a searchable 2-column card grid (`DeckDetailScreen`), and multi-deck selection in `SetupScreen` wired into match creation and resume.

## Changes

- `src/engine/decks.js`: Pure deck CRUD helpers, base-deck reset, `ro-RO` normalized target-word deduplication (`combineSelectedDeckCards`), and card search (`filterCardsByWord`).
- `src/storage/storage.js`: Versioned `taboo.v1.decks` `loadDecks` / `saveDecks` with schema validation and safe fallbacks.
- `src/engine/match.js`: Persists `selectedDeckIds` (default `["base"]`) in `MatchState.config`.
- `src/screens/HomeScreen.jsx`, `src/screens/DecksScreen.jsx`, `src/screens/DeckDetailScreen.jsx`, `src/screens/DecksScreen.module.css`: **Pachete** entry from Home, deck list with card counts, create/delete custom decks, reset base deck, and searchable 2-column card grid.
- `src/screens/SetupScreen.jsx`, `src/App.jsx`: Multi-deck chip selector in match setup with non-empty validation and combined deduplicated match card resolution.
- `test/decks.test.js`, `test/DecksScreen.test.jsx`, `test/SetupScreen.test.jsx`, `test/match.test.js`: Unit and UI tests covering R1–R7.

## How to test

```bash
npm ci
npm test
npm run lint
npm run build
```

Manual check: run `npm run preview`, tap **Pachete** on Home to create/delete custom decks, reset **Pachet de bază**, open a deck to search its 2-column card grid, and toggle decks in **Joc nou**.

## Quality gates

| Gate | Task file | Result |
| --- | --- | --- |
| Plan critique | `critique.md`, round 1 | approved |
| Code review | `review.md`, round 1 | approved |
| Tests | `test-report.md`, round 1 | pass |

## Tech debt

- None

## Follow-ups

- `deck-card-editor`: Tap-to-zoom inline card editing, adding cards, and press-and-hold multi-select (corner checkboxes + top-left cancel, move/copy to another deck, and delete).
