---
task: card-deck-and-storage
artifact: scope
version: 1
status: confirmed
branch: card-deck-and-storage
roadmap_item: card-deck-and-storage
---

# Scope: Card deck and storage

## Goal

Provide a single unified Romanian Taboo starter card deck (`src/data/cards.ro.json`), a pure non-repeating deck shuffle/draw engine (`src/engine/deck.js`), a versioned `localStorage` adapter for settings and resumable match snapshots (`src/storage/`), and automated dataset/engine/storage validation tests so upcoming gameplay screens can draw cards and persist state safely offline.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | Bundle 20 curated Romanian Taboo starter cards in `src/data/cards.ro.json` using one unified schema (`id`, `word`, `tabooWords` of 5 distinct non-empty strings, no `deckColor`) with proper Romanian diacritics (`UI-3`). | Given `src/data/cards.ro.json` is imported, when validated, then it contains 20 valid Romanian cards with unique non-empty IDs, non-empty target words, and 5 distinct taboo words none matching `word` case-insensitively. |
| R2 | Implement a pure card dataset validator in `src/data/validateDeck.js` using plain JavaScript (zero new runtime dependencies). | Given any card array, when `validateDeck(cards)` runs, then it reports valid for conforming cards and returns specific errors for missing fields, duplicate IDs, wrong taboo word count, duplicate taboo words, or taboo words matching `word` case-insensitively. |
| R3 | Implement pure Fisher-Yates shuffle and non-repeating card draw in `src/engine/deck.js` with injectable `rng = Math.random` (`JS-7`, `JS-8`). | Given a deck and a list of `usedIds`, when `drawNextCard(deck, usedIds, options)` runs, then it never repeats an unused card, does not mutate inputs, and behaves deterministically with a seeded/fixed `rng`. |
| R4 | Recycle and reshuffle the deck safely when all cards have been used, avoiding repeating the immediately previous card (`DATA-4`). | Given all cards in a deck of 2+ cards are in `usedIds` with `lastCardId` set, when `drawNextCard` runs, then it resets `usedIds` cleanly and draws a card different from `lastCardId` without throwing. |
| R5 | Implement versioned `localStorage` persistence for `settings` (`taboo.v1.settings`: `soundEnabled`, `vibrationEnabled`, `defaultRoundSeconds`) in `src/storage/storage.js` (`DATA-1`, `DATA-2`, `DATA-5`, `DATA-6`). | Given valid, missing, malformed JSON, wrong `schemaVersion`, or blocked `localStorage`, when `loadSettings` / `saveSettings` / `clearSettings` run, then valid data round-trips cleanly and invalid or blocked storage falls back to `DEFAULT_SETTINGS` without throwing. |
| R6 | Implement versioned `localStorage` persistence for `activeMatch` (`taboo.v1.activeMatch`) in `src/storage/storage.js` without affecting saved settings (`DATA-2`, `DATA-5`, `DATA-6`). | Given a match snapshot, when `saveActiveMatch` / `loadActiveMatch` / `clearActiveMatch` run, then valid versioned snapshots round-trip, corrupted/unsupported data returns `null` safely, and clearing an active match never erases `taboo.v1.settings`. |
| R7 | Add automated Vitest unit tests covering dataset validation (including the real bundled 20-card starter deck), deck shuffle/draw/reshuffle edge cases, and `localStorage` adapter error/versioning behavior (`TEST-2`, `TEST-5`, `DATA-7`). | Given `npm test` and `npm run lint` run, then all unit tests pass deterministically without DOM/network dependencies and ESLint reports zero warnings. |

## Out of scope

- Multi-color card decks (`deckColor` removed per user decision: digital pass-and-play uses one unified deck instead of physical 4-color card splits).
- Full 200+ Romanian card library (`in-app-rules-and-full-deck`).
- Match setup UI, team management, round timer, scoring reducer, buzzer audio, and UI screens (`game-setup` and roadmap #4–#7).
- Web App Manifest and Service Worker (`pwa-offline-support`).

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| Single unified JSON deck (`src/data/cards.ro.json`) | Simpler schema, no artificial 4-color split, tiny bundle, offline-first (`D2`) | Diverges from `DATA-3`/`GAME_RULES.md` `deckColor` mentions (note for doc update) | chosen |
| Four color-grouped JSON decks | Matches physical board game card printing | Unnecessary complexity for single-phone digital play | rejected |
| Plain JS runtime validators | Zero new runtime dependencies, tiny bundle, fast (`D1`, `PWA-3`) | Hand-written checks instead of declarative schema DSL | chosen |
| Zod / Valibot | Concise schema syntax | Adds runtime dependency for simple flat objects | rejected |
| Pure Fisher-Yates + injectable `rng` | Unbiased O(n) shuffle, 100% deterministic unit tests (`JS-7`, `TEST-5`) | Requires passing `rng` in tests | chosen |
| `Array.prototype.sort(() => Math.random() - 0.5)` | One-liner | Biased distribution and non-deterministic | rejected |

Sources:

- https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API/Using_the_Web_Storage_API
- https://en.wikipedia.org/wiki/Fisher%E2%80%93Yates_shuffle

## Constraints and assumptions

- Plain JavaScript ES Modules (`D1`), zero new runtime dependencies.
- All code/tests/comments in English; all card `word` and `tabooWords` in natural Romanian with proper comma-below diacritics (`ă, â, î, ș, ț`).
- `src/storage/storage.js` accepts an optional `storage` parameter (defaulting to `globalThis.localStorage` guarded in `try`/`catch`) so pure unit tests can pass in-memory mocks cleanly (`DATA-1`, `DATA-7`).
- Note on human-owned docs: `docs/GAME_RULES.md` and `docs/standards/data.md` (`DATA-3`/`DATA-4`) currently mention `deckColor`; this task uses the user-confirmed single unified deck without `deckColor`.

## Impact

- Code areas touched: `src/data/cards.ro.json`, `src/data/validateDeck.js`, `src/engine/deck.js`, `src/storage/storage.js`, `test/deck.test.js`, `test/storage.test.js`.
- Blast radius: low (additive data/engine/storage modules; no existing UI screens modified).
- Increment budget: fits (~180–230 production lines across 3 JS files; static `cards.ro.json` and tests do not count per `AGENTS.md`).

## Split and placeholders

- Placeholder: 20 starter Romanian cards in `src/data/cards.ro.json` (`TODO(TD-card-deck-and-storage-1)`), expanded to a full curated library in `in-app-rules-and-full-deck`.

## Follow-ups

- `in-app-rules-and-full-deck`: expand `src/data/cards.ro.json` from 20 starter cards to a full curated Romanian card library (`TD-card-deck-and-storage-1`).
- `game-setup`: wire `loadSettings`/`saveSettings` and `saveActiveMatch` into the Romanian setup screen (without team deck-color selection if unified deck is kept).

## Open questions

- None
