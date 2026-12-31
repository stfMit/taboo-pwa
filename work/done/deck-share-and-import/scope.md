---
task: deck-share-and-import
artifact: scope
version: 1
status: confirmed
branch: deck-share-and-import
roadmap_item: new
---

# Scope: Deck share and import

## Goal

Players can export/share any deck from `DecksScreen` as a `.taboo.json` file (using the native mobile Web Share API with automatic file-download fallback) and import `.json` deck files into their local deck library without overwriting existing decks.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | Pure `serializeDeckForExport(deck)` and `parseImportedDeck(rawJson, existingDecks, idGenerator)` in `src/engine/decks.js` with strict card validation and auto-renaming on name collision | Given valid exported JSON whose deck name already exists (`"Prieteni"`), when `parseImportedDeck` runs, then it appends a new custom deck named `"Prieteni (2)"` with fresh card IDs; given invalid JSON or invalid cards, it returns a Romanian error without mutating decks. |
| R2 | Browser share/download helper `shareOrDownloadDeck(deck)` in `src/storage/deckTransfer.js` using `navigator.canShare` / `navigator.share` with `.taboo.json` download fallback | Given a browser where `navigator.canShare` supports file sharing, when `shareOrDownloadDeck` is called, then it invokes `navigator.share` and ignores `AbortError`; otherwise it triggers a `.taboo.json` download without throwing. |
| R3 | Share icon button (`aria-label="Distribuie <deck.name>"`) on every deck row in `DecksScreen` | Given `DecksScreen`, when the player taps the share icon on a deck, then `shareOrDownloadDeck` runs for that deck and shows a Romanian status confirmation. |
| R4 | Import icon button (`aria-label="Importă pachet"`) in `DecksScreen` wired to a `.json` file input that imports and persists valid decks or displays a Romanian error alert | Given `DecksScreen`, when the player selects a valid `.json` deck file, then the imported deck appears in the list and persists in `localStorage`; when an invalid file is selected, a Romanian `role="alert"` error is shown. |

## Out of scope

- Backend cloud sharing, shareable URLs, or QR code generation.
- Overwriting or merging into an existing deck on import (always creates a new custom deck).

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| `.taboo.json` file via Web Share API + download fallback & `<input type="file">` | 100% offline, handles 500+ card decks cleanly over WhatsApp/AirDrop/Telegram, zero dependencies | Desktop browsers fall back to file download | chosen |
| Clipboard JSON / Base64 text copy-paste | No file picker | Awkward for 500-card decks (~70 KB text) | rejected |
| URL hash / QR code encoding | Single-tap link | Exceeds URL/QR size limits for large decks | rejected |

Sources:

- [MDN Web Share API (`navigator.share`)](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share)
- [MDN `navigator.canShare()`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/canShare)

## Constraints and assumptions

- Plain JavaScript (ES Modules), React 19, Vite 8, CSS Modules, zero new runtime dependencies.
- All player-facing UI copy and error messages are in Romanian with proper diacritics (`ă, â, î, ș, ț`).

## Impact

- Code areas touched: `src/engine/decks.js`, `src/storage/deckTransfer.js` (new), `src/components/DeckIcons.jsx`, `src/screens/DecksScreen.jsx`, `src/App.jsx`.
- Blast radius: low — isolated to deck management; gameplay screens untouched.
- Increment budget: fits (~170 lines JS/JSX across 5 production files, 0 new runtime dependencies).

## Split and placeholders

None — fits in a single increment.

## Follow-ups

- None

## Open questions

- None
