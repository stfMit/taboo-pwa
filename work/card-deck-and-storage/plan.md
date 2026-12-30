---
task: card-deck-and-storage
artifact: plan
version: 1
scope_version: 1
answers_critique_round: 0
---

# Plan: Card deck and storage

## Summary

Add the unified 20-card Romanian starter deck (`src/data/cards.ro.json`), a pure dataset validator (`src/data/validateDeck.js`), a pure Fisher-Yates shuffle and non-repeating draw/reshuffle engine (`src/engine/deck.js`), and a versioned `localStorage` adapter (`src/storage/storage.js`) for settings and active match snapshots. Cover all modules with deterministic Vitest unit tests in `test/deck.test.js` and `test/storage.test.js` with zero new runtime dependencies.

## Context

- `work/card-deck-and-storage/scope.md`: confirms single unified deck schema (no `deckColor`), 20 starter Romanian cards, pure engine with injectable `rng`, and versioned `taboo.v1.*` storage keys.
- `docs/standards/data.md`: `DATA-1` (storage module boundary), `DATA-2` (versioned schema + safe fallback), `DATA-4` (non-repeating draw + safe reshuffle), `DATA-5` (namespaced keys), `DATA-6` (`try`/`catch` storage errors), `DATA-7` (isolated test data).
- `docs/standards/javascript.md`: `JS-2`, `JS-3`, `JS-4`, `JS-7` (pure engine, injectable `rng`), `JS-8` (immutability), `JS-9` (`??`/`?.`), `JS-10` (ESLint 0 warnings).
- `docs/standards/testing.md`: `TEST-2` (pure engine tests without DOM), `TEST-4` (essential tests only), `TEST-5` (independent, deterministic), `TEST-7` (existing tests keep passing).

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `src/data/cards.ro.json` | create | 20 curated Romanian Taboo starter cards (unified schema, proper diacritics) |
| 2 | `src/data/validateDeck.js` | create | Pure card and deck schema validator (`validateDeck`) |
| 3 | `src/engine/deck.js` | create | Pure `shuffleDeck` (Fisher-Yates) and `drawNextCard` with safe recycle/reshuffle |
| 4 | `src/storage/storage.js` | create | Versioned `localStorage` adapter for `taboo.v1.settings` and `taboo.v1.activeMatch` |
| 5 | `test/deck.test.js` | create | Unit tests for `validateDeck`, bundled `cards.ro.json`, `shuffleDeck` and `drawNextCard` |
| 6 | `test/storage.test.js` | create | Unit tests for settings and active match persistence, versioning and error fallbacks |

## Steps

### Step 1. Create the 20-card Romanian starter deck (`src/data/cards.ro.json`)

Create a JSON array of 20 curated Romanian Taboo cards with natural everyday Romanian words and proper comma-below diacritics (`ă, â, î, ș, ț`, `UI-3`). Each card has:
- `id`: `"ro-001"` through `"ro-020"`
- `word`: non-empty Romanian target word
- `tabooWords`: exactly 5 distinct non-empty Romanian strings, none matching `word` case-insensitively.

### Step 2. Implement the pure deck validator (`src/data/validateDeck.js`)

Export `TABOO_WORDS_PER_CARD = 5` and `validateDeck(cards)` returning `{ valid, errors }`.
- Include a `TODO(TD-card-deck-and-storage-1)` comment noting `cards.ro.json` currently holds 20 starter cards to be expanded in `in-app-rules-and-full-deck`.
- Normalize strings with `trim()` and compare case-insensitively using `toLocaleLowerCase("ro-RO")`.
- Validate: non-empty array, plain object entries, unique non-empty `id`, non-empty `word`, `tabooWords` array of length 5 with non-empty strings, no duplicate taboo words, and no taboo word matching `word`.

```javascript
const normalize = (value) => value.trim().toLocaleLowerCase("ro-RO");

export function validateDeck(cards) {
  const errors = [];
  if (!Array.isArray(cards) || cards.length === 0) {
    return { valid: false, errors: ["Deck must be a non-empty array."] };
  }
  const seenIds = new Set();
  // Check each card's id uniqueness, word, and 5 distinct tabooWords !== word
  return { valid: errors.length === 0, errors };
}
```

### Step 3. Implement pure Fisher-Yates shuffle and card draw (`src/engine/deck.js`)

Export `shuffleDeck(cards, rng = Math.random)` and `drawNextCard(deck, usedIds = [], options = {})` (`JS-7`, `JS-8`, `DATA-4`).
- `shuffleDeck` clones `cards` (`[...cards]`) and performs an unbiased backward Fisher-Yates shuffle using `rng`.
- `drawNextCard` throws an `Error` if `deck` is not a non-empty array. Otherwise it filters unused cards, shuffles them with `rng`, and returns `{ card, usedIds, recycled }`.
- When all cards are used (`remaining.length === 0`), it recycles the deck (`recycled: true`): for decks of 2+ cards with `lastCardId`, it excludes `lastCardId` from the first recycled draw so the immediately previous card cannot repeat; for a 1-card deck, it returns that card cleanly.

```javascript
export function drawNextCard(deck, usedIds = [], { lastCardId = null, rng = Math.random } = {}) {
  if (!Array.isArray(deck) || deck.length === 0) {
    throw new Error("Cannot draw from an empty deck.");
  }
  const usedSet = new Set(usedIds);
  const remaining = deck.filter((card) => !usedSet.has(card.id));
  if (remaining.length > 0) {
    const [card] = shuffleDeck(remaining, rng);
    return { card, usedIds: [...usedIds, card.id], recycled: false };
  }
  const candidates =
    deck.length > 1 && lastCardId !== null ? deck.filter((c) => c.id !== lastCardId) : deck;
  const [card] = shuffleDeck(candidates.length > 0 ? candidates : deck, rng);
  return { card, usedIds: [card.id], recycled: true };
}
```

### Step 4. Implement versioned `localStorage` adapter (`src/storage/storage.js`)

Export `SCHEMA_VERSION = 1`, `STORAGE_KEYS`, `DEFAULT_SETTINGS`, `loadSettings`, `saveSettings`, `clearSettings`, `loadActiveMatch`, `saveActiveMatch`, `clearActiveMatch` (`DATA-1`, `DATA-2`, `DATA-5`, `DATA-6`).
- `resolveStorage(storage)` returns the injected `storage` if provided, or `globalThis.localStorage` guarded in `try`/`catch` (returning `null` if unavailable).
- `sanitizeSettings(raw)` validates `soundEnabled` (boolean), `vibrationEnabled` (boolean), and `defaultRoundSeconds` (integer between 15 and 300), falling back per-field to `DEFAULT_SETTINGS`.
- `saveSettings` / `loadSettings` store flat `{ schemaVersion: 1, soundEnabled, vibrationEnabled, defaultRoundSeconds }` under `taboo.v1.settings`; `loadSettings` always returns a fresh settings object.
- `saveActiveMatch` / `loadActiveMatch` store `{ schemaVersion: 1, match }` under `taboo.v1.activeMatch`; `loadActiveMatch` returns `null` if missing, malformed, wrong `schemaVersion`, or non-object `match`.
- `clearActiveMatch` only removes `taboo.v1.activeMatch` and never touches `taboo.v1.settings`.

```javascript
function resolveStorage(storage) {
  if (storage !== undefined) return storage;
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
```

### Step 5. Add unit tests (`test/deck.test.js`, `test/storage.test.js`)

Write pure, deterministic Vitest tests (`TEST-2`, `TEST-4`, `TEST-5`, `DATA-7`) using small inline fixtures and in-memory mock storage (plus a throwing mock storage for blocked/quota errors). Verify `npm test`, `npm run lint`, and `npm run build`.

## Interfaces and data

- `src/data/cards.ro.json`: `Array<{ id: string, word: string, tabooWords: [string, string, string, string, string] }>` (20 entries).
- `src/data/validateDeck.js`: `validateDeck(cards) -> { valid: boolean, errors: string[] }`.
- `src/engine/deck.js`:
  - `shuffleDeck(cards, rng = Math.random) -> Card[]`
  - `drawNextCard(deck, usedIds = [], { lastCardId = null, rng = Math.random } = {}) -> { card: Card, usedIds: string[], recycled: boolean }`
- `src/storage/storage.js`:
  - `STORAGE_KEYS = { settings: "taboo.v1.settings", activeMatch: "taboo.v1.activeMatch" }`
  - `DEFAULT_SETTINGS = { soundEnabled: true, vibrationEnabled: true, defaultRoundSeconds: 60 }`
  - `loadSettings(storage?) -> Settings`, `saveSettings(settings, storage?) -> boolean`, `clearSettings(storage?) -> boolean`
  - `loadActiveMatch(storage?) -> object | null`, `saveActiveMatch(match, storage?) -> boolean`, `clearActiveMatch(storage?) -> boolean`
- New dependencies: none.

## Tests

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | `test/deck.test.js` | Real `src/data/cards.ro.json` has 20 cards and passes `validateDeck` | R1, R7 | new |
| T2 | `test/deck.test.js` | `validateDeck` rejects duplicate IDs, wrong taboo count, duplicate taboo words, and taboo word matching `word` case-insensitively | R2, R7 | new |
| T3 | `test/deck.test.js` | `shuffleDeck` and `drawNextCard` are deterministic with fixed `rng`, never repeat unused cards, and do not mutate inputs | R3, R7 | new |
| T4 | `test/deck.test.js` | `drawNextCard` recycles exhausted deck without repeating `lastCardId` (2+ cards) and handles 1-card deck + empty deck error | R4, R7 | new |
| T5 | `test/storage.test.js` | `saveSettings` / `loadSettings` / `clearSettings` round-trip, fall back to `DEFAULT_SETTINGS` on missing/corrupt/wrong-version/throwing storage | R5, R7 | new |
| T6 | `test/storage.test.js` | `saveActiveMatch` / `loadActiveMatch` / `clearActiveMatch` round-trip, return `null` on corrupt/wrong-version/throwing storage, and clearing match keeps settings intact | R6, R7 | new |
| T7 | `test/foundation.test.js`, `test/App.test.jsx` | Existing foundation and HomeScreen tests still pass | regression | existing |

Commands: `npm test`, `npm run lint`, `npm run build` (all must exit 0 with zero errors/warnings).

## Placeholders and tech debt

| Placeholder | Why | Removed by |
| --- | --- | --- |
| 20 starter Romanian cards in `src/data/cards.ro.json` (`TODO(TD-card-deck-and-storage-1)`) | Full 200+ card library is a dedicated later increment | `in-app-rules-and-full-deck` |

## Size

- Production code: about 195 changed lines in 3 JS files (`cards.ro.json` and tests excluded per `AGENTS.md`); new runtime dependencies: none.
- Increment budget: fits.

## Risks

- Romanian diacritics case-folding differences across locales: mitigated by using `toLocaleLowerCase("ro-RO")` in `validateDeck.js`.
- Accessing `globalThis.localStorage` getter in strict privacy modes can throw before `getItem`: mitigated by wrapping the getter lookup in `resolveStorage` inside `try`/`catch`.
