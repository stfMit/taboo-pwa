---
task: card-deck-and-storage
artifact: dev-log
plan_version: 1
round: 1
status: done
---

# Development log: card-deck-and-storage

One entry per increment, in commit order: a plan step, or a fix in a fix round. The code review reads the increments one by one, so each entry says what the reviewer needs to know about its commit.

## Increment 1: 1. Create the 20-card Romanian starter deck

- Commit: `7c8c079` feat(data): add 20-card romanian starter deck
- Changes: `src/data/cards.ro.json`: added 20 curated Romanian Taboo starter cards (`ro-001`..`ro-020`) with unified schema (`id`, `word`, 5 `tabooWords`) and proper comma-below diacritics
- Decisions: used singular `"Lanternă"` for `ro-020` to keep all target words natural singular Romanian nouns
- Tests: validated in Increment 5 (T1)
- Review focus: Romanian diacritics (`ă, â, î, ș, ț`), no `deckColor` field, no taboo word repeating `word`
- Deviation from the plan: none

## Increment 2: 2. Implement the pure deck validator

- Commit: `399c564` feat(data): add pure card deck validator
- Changes: `src/data/validateDeck.js`: added `TABOO_WORDS_PER_CARD` and `validateDeck(cards)` with `ro-RO` case-insensitive normalization and `TODO(TD-card-deck-and-storage-1)`
- Decisions: trimmed card IDs before duplicate checking to catch whitespace-padded duplicates
- Tests: validated in Increment 5 (T1, T2)
- Review focus: `toLocaleLowerCase("ro-RO")` normalization, handling of non-object cards and non-array `tabooWords`
- Deviation from the plan: none

## Increment 3: 3. Implement pure Fisher-Yates shuffle and card draw

- Commit: `69c4ca7` feat(engine): add pure deck shuffle and draw
- Changes: `src/engine/deck.js`: added pure `shuffleDeck(cards, rng)` and `drawNextCard(deck, usedIds, options)` with safe recycle/reshuffle
- Decisions: none
- Tests: validated in Increment 5 (T3, T4)
- Review focus: immutability of `deck` and `usedIds`, 2+ card recycle excluding `lastCardId`, 1-card deck recycle, empty deck error
- Deviation from the plan: none

## Increment 4: 4. Implement versioned `localStorage` adapter

- Commit: `0cfd110` feat(storage): add versioned localStorage adapter
- Changes: `src/storage/storage.js`: added `SCHEMA_VERSION`, `STORAGE_KEYS`, `DEFAULT_SETTINGS`, `loadSettings`, `saveSettings`, `clearSettings`, `loadActiveMatch`, `saveActiveMatch`, `clearActiveMatch`
- Decisions: added `isPlainObject` guard and per-field `sanitizeSettings` (round seconds integer in 15..300) so partially corrupted payloads still recover safely
- Tests: validated in Increment 5 (T5, T6)
- Review focus: `resolveStorage` `try`/`catch` around `globalThis.localStorage`, `schemaVersion` checks, `clearActiveMatch` never touching `taboo.v1.settings`
- Deviation from the plan: none

## Increment 5: 5. Add unit tests

- Commit: `46f070a` test(deck,storage): add unit tests for deck and storage
- Changes: `test/deck.test.js` and `test/storage.test.js`: added deterministic unit tests (T1–T6) using inline fixtures and in-memory/throwing mock storage, including Romanian diacritic case pair (`"Școală"`/`"școală"`) per critique suggestion
- Decisions: none
- Tests: T1–T6 added; T7 (`test/foundation.test.js`, `test/App.test.jsx`) re-verified
- Review focus: determinism (`rng` injection), storage isolation (no real `localStorage` mutation), error-path coverage
- Deviation from the plan: none

## Commands

| Command | Result |
| --- | --- |
| test: `npm test` | 16 passed, 0 failed (4 test files) |
| lint: `npm run lint` | no problems (0 errors, 0 warnings) |
| build: `npm run build` | built in 588ms (`dist/` generated) |

## Notes for testing

- Pure data, engine, and storage modules with no UI screen changes yet; verify via `npm test`, `npm run lint`, and `npm run build`.
- `src/data/cards.ro.json` is a 20-card starter deck (`TD-card-deck-and-storage-1`), to be expanded in `in-app-rules-and-full-deck`.
