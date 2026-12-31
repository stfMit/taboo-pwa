---
task: deck-card-editor
artifact: plan
version: 1
scope_version: 1
answers_critique_round: 0
---

# Plan: Deck card editor and multi-select transfer

## Summary

Extend `src/engine/decks.js` with pure card CRUD and transfer helpers (`addCardToDeck`, `updateCardInDeck`, `removeCardsFromDeck`, `copyCardsToDeck`, `moveCardsToDeck`), add a zoomed-in `CardEditorModal` for inline editing and creating cards, and upgrade `DeckDetailScreen` with Pointer Events press-and-hold multi-select, corner checkboxes, and a top-left action bar (**Anulează**, **Mută / Copiază**, **Șterge**) wired to `App` and `saveDecks`.

## Context

- `src/engine/decks.js`: Pure deck-library module (`JS-7`, `JS-8`) with `ro-RO` normalization.
- `src/screens/DeckDetailScreen.jsx` & `src/screens/DecksScreen.module.css`: Existing 2-column searchable card grid (`REACT-6`, `REACT-7`, `UI-1`).
- `src/App.jsx`: Owns `decks` state and persists changes via `saveDecks` (`DATA-1`).

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `src/engine/decks.js` | modify | Add `validateCardDraft`, `addCardToDeck`, `updateCardInDeck`, `removeCardsFromDeck`, `copyCardsToDeck`, `moveCardsToDeck` (`JS-7`, `JS-8`) |
| 2 | `src/components/CardEditorModal.jsx` | create | Full-screen zoomed card dialog for inline editing of `word` and 5 `tabooWords` (`REACT-1`, `REACT-7`, `UI-2`, `UI-5`) |
| 3 | `src/screens/DeckDetailScreen.jsx` | modify | Add **+ Carte nouă**, tap-to-zoom editor, Pointer Events long-press (~450ms) multi-select with corner checkboxes, top-left action bar, and transfer deck picker |
| 4 | `src/screens/DecksScreen.module.css` | modify | Add zoomed modal, corner checkbox, top-left selection bar, and transfer picker styles (`UI-1`, `UI-2`, `UI-7`) |
| 5 | `src/App.jsx` | modify | Wire card add/update/remove/copy/move handlers from `DeckDetailScreen` to `decks` state and `saveDecks` |

## Steps

### Step 1. Add pure card mutation & transfer helpers (`src/engine/decks.js`)

Add `validateCardDraft({ word, tabooWords })` checking non-empty `word` and exactly 5 distinct non-empty `tabooWords` (none matching `word` in `ro-RO`), returning a Romanian error string or `null`. Implement immutable helpers (`JS-7`, `JS-8`):
- `addCardToDeck(decks, deckId, draft, idGenerator)` -> `{ decks, error }`
- `updateCardInDeck(decks, deckId, cardId, draft)` -> `{ decks, error }`
- `removeCardsFromDeck(decks, deckId, cardIds)` -> `Deck[]`
- `copyCardsToDeck(decks, sourceDeckId, targetDeckId, cardIds, idGenerator)` -> `Deck[]` (clones selected cards with fresh IDs into target deck)
- `moveCardsToDeck(decks, sourceDeckId, targetDeckId, cardIds, idGenerator)` -> `Deck[]` (copies to target deck and removes from source deck)

```javascript
export function moveCardsToDeck(decks, sourceDeckId, targetDeckId, cardIds, idGenerator) {
  if (sourceDeckId === targetDeckId) return decks;
  const copied = copyCardsToDeck(decks, sourceDeckId, targetDeckId, cardIds, idGenerator);
  return removeCardsFromDeck(copied, sourceDeckId, cardIds);
}
```

### Step 2. Create `CardEditorModal` (`src/components/CardEditorModal.jsx`)

Render a `<div role="dialog" aria-modal="true" aria-label={...}>` overlay containing a zoomed-in card form with an input for `word` (`Cuvânt țintă`) and 5 inputs for `tabooWords` (`Cuvânt interzis 1..5`), an inline `role="alert"` error message, **Salvează**, and **Anulează** (`UI-2`, `UI-3`, `UI-5`).

### Step 3. Upgrade `DeckDetailScreen.jsx`, `DecksScreen.module.css`, and `App.jsx`

- In `DeckDetailScreen.jsx`:
  - Add **+ Carte nouă** button opening `CardEditorModal` with empty draft.
  - On each card button, attach Pointer Events (`onPointerDown` starts a 450ms timer; `onPointerUp`, `onPointerLeave`, `onPointerCancel` clear it). When the timer fires, set `longPressTriggeredRef.current = true` and add `card.id` to `selectedIds` (entering multi-select mode). On `onClick`: if `longPressTriggeredRef.current`, reset it and return; if in multi-select mode, toggle `card.id` in `selectedIds`; otherwise open `CardEditorModal` for that card.
  - In multi-select mode (`selectedIds.length > 0`): render a corner checkbox indicator on every card (`✓` when selected, empty box otherwise) and a top-left action bar with **Anulează**, **Mută / Copiază** (toggles a target-deck picker listing `otherDecks` with **Copiază** and **Mută** buttons), and **Șterge**.
- In `App.jsx`: pass `otherDecks` and `onAddCard`, `onUpdateCard`, `onRemoveCards`, `onCopyCards`, `onMoveCards` to `DeckDetailScreen`, persisting every update via `saveDecks`.

```javascript
function startLongPress(cardId) {
  clearLongPress();
  longPressTriggeredRef.current = false;
  longPressTimerRef.current = setTimeout(() => {
    longPressTriggeredRef.current = true;
    setSelectedIds((prev) => (prev.includes(cardId) ? prev : [...prev, cardId]));
  }, LONG_PRESS_MS);
}
```

## Interfaces and data

- `src/engine/decks.js` exports: `validateCardDraft`, `addCardToDeck`, `updateCardInDeck`, `removeCardsFromDeck`, `copyCardsToDeck`, `moveCardsToDeck`
- `CardEditorModal` props: `initialCard`, `title`, `onSave(draft)`, `onClose()`
- `DeckDetailScreen` new props: `otherDecks`, `onAddCard`, `onUpdateCard`, `onRemoveCards`, `onCopyCards`, `onMoveCards`
- New runtime dependencies: none

## Tests

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | `test/decks.test.js` | `validateCardDraft` rejections (`ro-RO`), `addCardToDeck`, `updateCardInDeck`, `removeCardsFromDeck`, `copyCardsToDeck`, `moveCardsToDeck` | R1 | existing (extend) |
| T2 | `test/DeckCardEditor.test.jsx` | Tap card -> zoomed editor -> edit & save persists; **+ Carte nouă** adds card; press-and-hold (450ms) enters multi-select with corner checkboxes, toggles cards, **Anulează** / **Șterge** / **Copiază** / **Mută** to another deck | R2, R3, R4, R5, R6 | new |

Commands: `npm test`, `npm run lint`, `npm run build` (all must pass with 0 errors and 0 warnings).

## Placeholders and tech debt

| Placeholder | Why | Removed by |
| --- | --- | --- |
| None | Complete implementation | — |

## Size

- Production code: about 260 changed/new lines of JS/JSX (+ ~95 lines CSS) in 5 files; new runtime dependencies: none
- Increment budget: fits (<= 300 lines JS/JSX, <= 10 files, 0 new runtime deps)

## Risks

- Long-press timer leaking on unmount: clear `longPressTimerRef` in a cleanup `useEffect` (`REACT-4`).
- Ghost click after long-press release: `longPressTriggeredRef` suppresses the immediate `onClick` after a long-press triggers.
