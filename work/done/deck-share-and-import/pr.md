---
task: deck-share-and-import
artifact: pr
branch: deck-share-and-import
base: main
updated_commit: none
pr: https://github.com/stfMit/taboo-pwa/pull/15
---

# feat(decks): add offline deck share and JSON import

## Summary

Adds offline-friendly deck sharing/exporting (`.taboo.json` via native Web Share API with automatic file-download fallback) and `.json` file importing in `DecksScreen` with full card validation and automatic renaming on duplicate deck names (`"Name (2)"`).

## Changes

- `src/engine/decks.js`: Added `DECK_EXPORT_FORMAT`, `DECK_EXPORT_VERSION`, `serializeDeckForExport`, and `parseImportedDeck` with `validateCardDraft` validation and `ro-RO` collision renaming.
- `src/storage/deckTransfer.js`: Added `buildDeckFileName` and `shareOrDownloadDeck` using `navigator.canShare` / `navigator.share` (ignoring `AbortError`) with `Blob` download fallback.
- `src/components/DeckIcons.jsx`, `src/screens/DecksScreen.jsx`, `src/App.jsx`: Added `ShareIcon`, `ImportIcon`, header **Importă pachet** button + hidden `.json` file input, per-deck **Distribuie** button, and status/error feedback.
- `test/decks.test.js`, `test/DeckShareImport.test.jsx`: Unit and UI tests covering R1–R4.

## How to test

```bash
npm ci
npm test
npm run lint
npm run build
```

Manual check: run `npm run preview`, open **Pachete**, tap the share icon on any deck to share/download a `.taboo.json` file, and tap the import icon in the header to import a `.json` deck file.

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
