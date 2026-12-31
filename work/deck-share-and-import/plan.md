---
task: deck-share-and-import
artifact: plan
version: 1
scope_version: 1
answers_critique_round: 0
---

# Plan: Deck share and import

## Summary

Add pure deck export/import serialization (`serializeDeckForExport`, `parseImportedDeck`) in `src/engine/decks.js`, a browser Web Share API + `.taboo.json` download fallback helper in `src/storage/deckTransfer.js`, `ShareIcon` and `ImportIcon` in `src/components/DeckIcons.jsx`, and share/import controls in `DecksScreen` wired to `App` and `saveDecks`.

## Context

- `src/engine/decks.js`: Pure deck-library module with `validateCardDraft` and `ro-RO` normalization (`JS-7`, `JS-8`).
- `src/components/DeckIcons.jsx` & `src/screens/DecksScreen.jsx`: Existing icon-first deck menu (`UI-2`, `UI-3`, `UI-5`).
- `src/App.jsx`: Owns `decks` state and persists via `saveDecks` (`DATA-1`).

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `src/engine/decks.js` | modify | Add `serializeDeckForExport(deck)` and `parseImportedDeck(rawJson, existingDecks, idGenerator)` (`JS-7`, `JS-8`) |
| 2 | `src/storage/deckTransfer.js` | create | Browser `shareOrDownloadDeck(deck)` with `navigator.canShare` / `navigator.share` and `.taboo.json` download fallback (`DATA-6`) |
| 3 | `src/components/DeckIcons.jsx` | modify | Add `ShareIcon` and `ImportIcon` (`UI-5`) |
| 4 | `src/screens/DecksScreen.jsx` | modify | Add header **Importă pachet** icon button + hidden `.json` file input, per-deck **Distribuie `<name>`** icon button, and status banner |
| 5 | `src/App.jsx` | modify | Add `handleImportDeck(rawJson)` persisting imported decks via `saveDecks` and pass `onImportDeck` to `DecksScreen` |

## Steps

### Step 1. Add pure export/import helpers (`src/engine/decks.js`)

Add `DECK_EXPORT_FORMAT = "taboo-deck"` and `DECK_EXPORT_VERSION = 1`.
- `serializeDeckForExport(deck)`: returns `JSON.stringify({ format: DECK_EXPORT_FORMAT, schemaVersion: DECK_EXPORT_VERSION, name: deck.name, cards: deck.cards.map(({ word, tabooWords }) => ({ word, tabooWords: [...tabooWords] })) }, null, 2)`.
- `parseImportedDeck(rawJson, existingDecks, idGenerator)`: parses JSON safely; validates `name` (non-empty string) and `cards` (array where every card passes `validateCardDraft`); auto-renames on `ro-RO` collision (`"${base} (${n})"` starting at `n = 2`); creates `{ id, name, isBase: false, cards }` with fresh card IDs; returns `{ decks, deck, error }`.

```javascript
function makeUniqueDeckName(baseName, existingDecks) {
  const existing = new Set(existingDecks.map((d) => normalizeRo(d.name)));
  if (!existing.has(normalizeRo(baseName))) return baseName;
  let suffix = 2;
  while (existing.has(normalizeRo(`${baseName} (${suffix})`))) suffix += 1;
  return `${baseName} (${suffix})`;
}
```

### Step 2. Create `src/storage/deckTransfer.js`

Export `buildDeckFileName(name)` (sanitizes filename + `.taboo.json`) and `async function shareOrDownloadDeck(deck, { nav = globalThis.navigator } = {})`:
- Builds `json = serializeDeckForExport(deck)`, `Blob`, and `File` (if `typeof File === "function"`).
- If `nav?.canShare && nav?.share && file && nav.canShare({ files: [file] })`, calls `await nav.share({ title: deck.name, files: [file] })` and returns `"shared"`. On `AbortError`, returns `"cancelled"`.
- Otherwise creates an object URL, clicks a temporary `<a download={fileName}>`, revokes the URL, and returns `"downloaded"`.

### Step 3. Add icons and wire `DecksScreen.jsx` & `App.jsx`

- In `DeckIcons.jsx`: add `ShareIcon` and `ImportIcon`.
- In `DecksScreen.jsx`:
  - Add hidden `<input ref={fileInputRef} type="file" accept=".json,application/json" style={{ display: "none" }} aria-label="Fișier pachet JSON" onChange={handleFileChange} />` and header button (`aria-label="Importă pachet"`, `<ImportIcon />`). On file select, read text (`await file.text()`), pass to `onImportDeck(rawText)`, reset input value, and show either `role="alert"` error or `role="status"` confirmation (`"Pachetul „...“ a fost importat."`).
  - Add per-deck share button (`aria-label={\`Distribuie ${deck.name}\`}`, `<ShareIcon />`) calling `shareOrDownloadDeck(deck)` and showing status (`"Pachet distribuit."` or `"Pachet descărcat."`).
- In `App.jsx`: implement `handleImportDeck(rawJson)` using `parseImportedDeck` + `saveDecks` and pass `onImportDeck` to `DecksScreen`.

## Interfaces and data

- Export JSON format: `{ format: "taboo-deck", schemaVersion: 1, name: string, cards: { word: string, tabooWords: string[] }[] }`
- `src/storage/deckTransfer.js`: `shareOrDownloadDeck(deck)` -> `Promise<"shared" | "cancelled" | "downloaded">`
- New runtime dependencies: none

## Tests

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | `test/decks.test.js` | `serializeDeckForExport` + `parseImportedDeck` round-trip, auto-rename on `ro-RO` collision (`"Prieteni (2)"`), and rejection of malformed JSON / invalid cards | R1 | existing (extend) |
| T2 | `test/DeckShareImport.test.jsx` | `shareOrDownloadDeck` uses `navigator.share` (and ignores `AbortError`) + download fallback; `DecksScreen` share button and `.json` file import (valid + invalid) | R2, R3, R4 | new |

Commands: `npm test`, `npm run lint`, `npm run build` (all must pass with 0 errors and 0 warnings).

## Placeholders and tech debt

| Placeholder | Why | Removed by |
| --- | --- | --- |
| None | Complete implementation | — |

## Size

- Production code: about 170 changed/new lines of JS/JSX in 5 files; new runtime dependencies: none
- Increment budget: fits (<= 300 lines JS/JSX, <= 10 files, 0 new runtime deps)

## Risks

- `File.prototype.text()` in jsdom tests: support `typeof file.text === "function"` with `FileReader` fallback if needed, or mock `file.text` cleanly in tests.
- Re-importing the same file twice in a row: reset `event.target.value = ""` after reading so `onChange` fires again.
