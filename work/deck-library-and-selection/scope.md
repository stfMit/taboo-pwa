---
task: deck-library-and-selection
artifact: scope
version: 1
status: confirmed
branch: deck-library-and-selection
roadmap_item: new
---

# Scope: Deck library and match deck selection

## Goal

Players can manage a local library of Taboo card decks (with the bundled ~500 Romanian cards as **Pachet de bază**), create/delete custom decks, browse any deck's cards in a searchable card grid, and choose which decks to play with when starting a match.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | Versioned `localStorage` deck library (`taboo.v1.decks`) seeded with **Pachet de bază** (`id: "base"`) from `src/data/cards.ro.json` | Given empty or corrupted `localStorage`, when the library loads, then it returns **Pachet de bază** containing all bundled cards without throwing. |
| R2 | **Pachete** button on `HomeScreen` navigating to `DecksScreen` listing all decks with names and card counts | Given a player on `HomeScreen`, when they tap **Pachete**, then `DecksScreen` displays every deck with its name and card count and an **Înapoi** button. |
| R3 | Create custom decks with a unique non-empty name and delete custom decks (base deck cannot be deleted) | Given `DecksScreen`, when the player creates a deck named `"Prieteni"` and later deletes it, then it is added, persisted in `localStorage`, and removed while **Pachet de bază** has no delete action. |
| R4 | Reset **Pachet de bază** to its original bundled cards via **Resetează la implicit** | Given local modifications to **Pachet de bază**, when the player triggers **Resetează la implicit**, then the base deck's cards match the bundled `cards.ro.json` again. |
| R5 | Tapping a deck opens `DeckDetailScreen` showing its cards in a mobile-friendly grid with a search filter | Given a deck in `DecksScreen`, when the player taps it and types a query in the search input, then only matching cards (by target word) appear in the grid. |
| R6 | Multi-deck selector in `SetupScreen` defaulting to **Pachet de bază** and requiring at least one card across selected decks | Given `SetupScreen`, when the player deselects all non-empty decks and submits, then validation blocks match start with a Romanian error message. |
| R7 | Match draw pile combines selected decks, deduplicating by normalized target word (`ro-RO`), and persists `selectedDeckIds` for resume | Given two selected decks sharing a card with the same target word, when a match starts or resumes, then that word appears only once in the match draw pile. |

## Out of scope

- Editing card text (`word` / `tabooWords`), adding new cards, long-press multi-select, moving/copying cards between decks, and deleting individual cards (covered in `deck-card-editor`).
- Cloud sync, import/export JSON files, or IndexedDB migration.

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| Versioned `localStorage` (`taboo.v1.decks`) | Zero new dependencies, synchronous API matching `src/storage/storage.js`, ~70 KB for 500 cards (well under 5 MiB limit) | ~5 MiB origin cap if decks grow to tens of thousands of cards | chosen |
| IndexedDB via `idb` (~1 KB) | Large quota, async non-blocking I/O | Adds runtime dependency and async loading states across screens | rejected |
| IndexedDB via `Dexie.js` | Full ORM, queries, reactive hooks | Overkill for a small client-side deck list; adds runtime dependency | rejected |

Sources:

- [MDN Web Storage API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API)
- [MDN IndexedDB API](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)
- [idb on npm](https://www.npmjs.com/package/idb)

## Constraints and assumptions

- Plain JavaScript (ES Modules), React 19, Vite 8, CSS Modules, zero new runtime dependencies.
- All player-facing UI copy is in Romanian with proper diacritics (`ă, â, î, ș, ț`).
- Existing `taboo.v1.activeMatch` snapshots without `selectedDeckIds` fall back gracefully to **Pachet de bază**.

## Impact

- Code areas touched: `src/storage/decks.js` (new), `src/engine/decks.js` (new), `src/engine/match.js`, `src/App.jsx`, `src/screens/HomeScreen.jsx`, `src/screens/SetupScreen.jsx`, `src/screens/DecksScreen.jsx` (new), `src/screens/DeckDetailScreen.jsx` (new) + CSS Modules.
- Blast radius: medium — touches `HomeScreen`, `SetupScreen`, and `App` match card resolution, while keeping `ActiveRoundScreen` and `RoundSummaryScreen` untouched.
- Increment budget: fits when split from card editing/moving (see Split and placeholders).

## Split and placeholders

The full deck management request exceeds the ~300-line / 10-file increment budget and is split into two tasks:
1. **This task (`deck-library-and-selection`)**: Deck storage, **Pachete** menu, create/delete/reset decks, searchable card grid (`DeckDetailScreen`), and multi-deck selection in `SetupScreen` + gameplay.
2. **Follow-up (`deck-card-editor`)**: Tap-to-zoom inline card editor (edit `word` and 5 `tabooWords`, add cards) and press-and-hold multi-select in the card grid (corner checkboxes + top-left cancel / move-copy / delete controls).

No runtime placeholders are needed; `DeckDetailScreen` renders the read-only card grid cleanly until `deck-card-editor` adds tap-to-edit and long-press selection.

## Follow-ups

- `deck-card-editor`: Tap-to-zoom inline card editing, adding cards, and press-and-hold multi-select (checkboxes + top-left cancel, move/copy to another deck, and delete).

## Open questions

- None
