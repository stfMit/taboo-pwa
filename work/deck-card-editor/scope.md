---
task: deck-card-editor
artifact: scope
version: 1
status: confirmed
branch: deck-card-editor
roadmap_item: deck-card-editor
---

# Scope: Deck card editor and multi-select transfer

## Goal

Players can tap any card in a deck's grid to zoom it up and edit its target word or 5 taboo words inline, add new cards to a deck, and press-and-hold a card to enter multi-select mode with corner checkboxes and top-left controls to cancel, copy/move selected cards to another deck, or delete them locally.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | Pure deck card operations (`addCardToDeck`, `updateCardInDeck`, `removeCardsFromDeck`, `copyCardsToDeck`, `moveCardsToDeck`) with `ro-RO` card validation | Given a deck and card payload with missing or duplicate `ro-RO` words, when `addCardToDeck` or `updateCardInDeck` runs, then it returns a Romanian error without mutating the deck. |
| R2 | Tap a card in `DeckDetailScreen` to zoom it into an inline editor for `word` and its 5 `tabooWords`, persisting edits in `localStorage` | Given a card in `DeckDetailScreen`, when the player taps it, edits the target word or a taboo word, and taps **Salvează**, then the updated card appears in the grid and persists in `localStorage`. |
| R3 | **+ Carte nouă** button in `DeckDetailScreen` opening the zoomed card editor with empty fields to add a card | Given `DeckDetailScreen`, when the player taps **+ Carte nouă**, enters a valid word and 5 taboo words, and taps **Salvează**, then the new card is added to the deck and persisted. |
| R4 | Press-and-hold (~450ms via Pointer Events) on a card enters multi-select mode with a checked corner box on the held card and empty corner boxes on all other cards; tapping cards toggles selection | Given `DeckDetailScreen`, when the player presses and holds a card for 450ms, then that card shows a checked box, all other cards show empty boxes, and tapping another card toggles its checked state. |
| R5 | Top-left selection action bar in multi-select mode with **Anulează**, **Mută / Copiază**, and **Șterge** | Given multi-select mode with selected cards, when the player taps **Șterge** or **Anulează**, then **Șterge** removes the selected cards from the deck and persists, while **Anulează** exits multi-select without modifying cards. |
| R6 | **Mută / Copiază** opens a target-deck picker supporting both **Copiază** (keep in source) and **Mută** (remove from source) | Given multi-select mode and another deck `"Prieteni"`, when the player chooses **Copiază** or **Mută** into `"Prieteni"`, then `"Prieteni"` receives copies of the selected cards and the source deck keeps them on **Copiază** or removes them on **Mută**. |

## Out of scope

- Drag-and-drop card reordering or batch JSON import/export.
- Undo stack after deleting cards (base deck can still be restored via **Resetează la implicit**).

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| Native Pointer Events (`onPointerDown` / `onPointerUp` / `onPointerCancel`) with `setTimeout` | Unified mouse/touch/stylus support, zero dependencies, clean Vitest testing | Needs `onPointerMove` threshold or `onPointerCancel` so vertical scrolling cancels long-press | chosen |
| Legacy Touch Events (`onTouchStart` / `onTouchEnd`) + Mouse Events | Broad legacy support | Duplicate handlers and ghost-click bugs on mobile | rejected |
| Third-party gesture library (`@use-gesture/react`) | Built-in gesture recognizers | Adds runtime dependency for a single 450ms long-press timer | rejected |

Sources:

- [MDN Pointer Events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events)
- [MDN CSS `touch-action`](https://developer.mozilla.org/en-US/docs/Web/CSS/touch-action)

## Constraints and assumptions

- Plain JavaScript (ES Modules), React 19, Vite 8, CSS Modules, zero new runtime dependencies.
- Card validation rules match `src/data/validateDeck.js` (non-empty `word`, exactly 5 distinct non-empty `tabooWords`, none matching `word` in `ro-RO`).
- All player-facing UI copy is in Romanian with proper diacritics (`ă, â, î, ș, ț`).

## Impact

- Code areas touched: `src/engine/decks.js`, `src/App.jsx`, `src/screens/DeckDetailScreen.jsx`, `src/screens/DecksScreen.module.css`, and a small `src/components/CardEditorModal.jsx` (new) if needed to keep `DeckDetailScreen` clean.
- Blast radius: low — isolated to deck management screens and `src/engine/decks.js`; active gameplay screens untouched.
- Increment budget: fits (~260–290 lines JS/JSX across 4–5 production files, 0 new runtime dependencies).

## Split and placeholders

None — fits in a single increment.

## Follow-ups

- None

## Open questions

- None
