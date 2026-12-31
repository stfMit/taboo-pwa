---
task: deck-card-editor
artifact: pr
branch: deck-card-editor
base: main
updated_commit: none
pr: https://github.com/stfMit/taboo-pwa/pull/13
---

# feat(decks): add tap-to-zoom card editor and press-and-hold multi-select transfer

## Summary

Adds inline card editing (tap any card in `DeckDetailScreen` to zoom it up and edit `word` and its 5 `tabooWords`), **+ Carte nouă** card creation, and press-and-hold (~450ms via Pointer Events) multi-select mode with corner checkboxes and a top-left action bar to **Anulează**, **Mută / Copiază** (copy or move selected cards to another deck), or **Șterge** locally.

## Changes

- `src/engine/decks.js`: Added `validateCardDraft` (`ro-RO` checks), `addCardToDeck`, `updateCardInDeck`, `removeCardsFromDeck`, `copyCardsToDeck`, and `moveCardsToDeck`.
- `src/components/CardEditorModal.jsx`: Created accessible zoomed-in card dialog (`role="dialog"`, `aria-modal="true"`) for inline editing and creating cards.
- `src/screens/DeckDetailScreen.jsx`, `src/screens/DecksScreen.module.css`, `src/App.jsx`: Added **+ Carte nouă**, tap-to-zoom editor, Pointer Events long-press multi-select with corner checkboxes, top-left action bar, target-deck transfer picker, and `localStorage` persistence via `saveDecks`.
- `test/decks.test.js`, `test/DeckCardEditor.test.jsx`: Unit and UI tests covering R1–R6.

## How to test

```bash
npm ci
npm test
npm run lint
npm run build
```

Manual check: run `npm run preview`, open **Pachete** -> **Pachet de bază**, tap a card to zoom/edit inline, tap **+ Carte nouă** to add a card, or press-and-hold (~450ms) a card to enter multi-select mode with corner checkboxes and top-left **Anulează** / **Mută / Copiază** / **Șterge** actions.

## Quality gates

| Gate | Task file | Result |
| --- | --- | --- |
| Plan critique | `critique.md`, round 1 | approved |
| Code review | `review.md`, round 1 | approved |
| Tests | `test-report.md`, round 1 | pass |

## Tech debt

- None

## Follow-ups

- None
