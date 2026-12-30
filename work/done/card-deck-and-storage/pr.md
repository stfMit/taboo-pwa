---
task: card-deck-and-storage
artifact: pr
branch: card-deck-and-storage
base: main
updated_commit: none
pr: https://github.com/stfMit/task-api/pull/2
---

# feat(deck,storage): add Romanian starter card deck, draw engine and versioned storage

## Summary

Adds a unified 20-card Romanian Taboo starter deck (`src/data/cards.ro.json`), a pure dataset validator (`src/data/validateDeck.js`), a pure Fisher-Yates shuffle and non-repeating draw/reshuffle engine (`src/engine/deck.js`), and a versioned `localStorage` adapter (`src/storage/storage.js`) for settings and resumable match snapshots, backed by deterministic Vitest unit tests.

## Changes

- `src/data/cards.ro.json`: 20 curated Romanian Taboo starter cards (`ro-001`..`ro-020`) using one unified schema (`id`, `word`, 5 `tabooWords`, no `deckColor`) with proper diacritics (`ă, â, î, ș, ț`).
- `src/data/validateDeck.js`: pure `validateDeck(cards)` validator with `ro-RO` case-insensitive normalization for duplicate IDs, taboo word count, duplicate taboo words, and taboo words matching `word`.
- `src/engine/deck.js`: pure `shuffleDeck(cards, rng)` (Fisher-Yates) and `drawNextCard(deck, usedIds, options)` with immutable updates and safe recycle/reshuffle avoiding `lastCardId` on 2+ card decks.
- `src/storage/storage.js`: versioned `localStorage` adapter (`taboo.v1.settings` and `taboo.v1.activeMatch`) with `schemaVersion` validation, `try`/`catch` error fallbacks, and isolated clearing.
- `test/deck.test.js` & `test/storage.test.js`: deterministic Vitest unit tests covering dataset validation, shuffle/draw/reshuffle edge cases, and storage versioning/error fallbacks.

## How to test

```bash
npm ci
npm test
npm run lint
npm run build
```

All 16 tests across 4 test files pass, ESLint reports 0 errors/warnings, and Vite builds cleanly. Exploratory Node checks also verified the real 20-card deck, full 20-card non-repeating draw + 21st-card recycle, and safe fallback when `localStorage` is unavailable.

## Quality gates

| Gate | Task file | Result |
| --- | --- | --- |
| Plan critique | `critique.md`, round 1 | approved |
| Code review | `review.md`, round 1 | approved |
| Tests | `test-report.md`, round 1 | pass |

## Tech debt

- `TD-card-deck-and-storage-1`: `src/data/cards.ro.json` contains 20 curated starter Romanian cards instead of the full 200+ card library (removed by `in-app-rules-and-full-deck`).

## Follow-ups

- `in-app-rules-and-full-deck`: expand `src/data/cards.ro.json` from 20 starter cards to a full curated Romanian card library (`TD-card-deck-and-storage-1`).
- `game-setup`: wire `loadSettings`/`saveSettings` and `saveActiveMatch` into the Romanian match setup screen.
