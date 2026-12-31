---
task: deck-library-and-selection
artifact: plan
version: 1
scope_version: 1
answers_critique_round: 0
---

# Plan: Deck library and match deck selection

## Summary

Add a pure deck-library engine (`src/engine/decks.js`), versioned `localStorage` persistence (`taboo.v1.decks`) in `src/storage/storage.js`, a **Pachete** menu (`DecksScreen`) with a searchable card grid (`DeckDetailScreen`), and multi-deck selection in `SetupScreen` wired into `App` and `createMatch`. The bundled ~500 Romanian cards become **Pachet de bază** (`id: "base"`), and selected decks are combined and deduplicated by normalized target word (`ro-RO`).

## Context

- `src/storage/storage.js`: Existing versioned `localStorage` adapter (`taboo.v1.settings`, `taboo.v1.activeMatch`) with `try`/`catch` fallbacks (`DATA-1`, `DATA-2`, `DATA-5`, `DATA-6`).
- `src/engine/match.js`: `createMatch(config, cards)` shuffles `cards` and stores `config` on `MatchState` (`JS-7`).
- `src/App.jsx`: In-memory screen switcher (`"home"`, `"setup"`, `"match"`) passing `cards` into `createMatch`, `startRound`, and `applyCardOutcome`.
- `src/screens/HomeScreen.jsx` & `src/screens/SetupScreen.jsx`: Existing Romanian screens using CSS Modules (`UI-3`, `UI-7`).

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `src/engine/decks.js` | create | Pure deck CRUD helpers, base-deck reset, `ro-RO` word deduplication, and card search filter (`JS-7`, `JS-8`) |
| 2 | `src/storage/storage.js` | modify | Add `taboo.v1.decks` key, `loadDecks(bundledCards, storage)`, and `saveDecks(decks, storage)` (`DATA-1`, `DATA-2`, `DATA-5`, `DATA-6`) |
| 3 | `src/engine/match.js` | modify | Persist `selectedDeckIds` in `MatchState.config` (defaulting to `["base"]`) |
| 4 | `src/screens/HomeScreen.jsx` | modify | Add **Pachete** button (`onOpenDecks`) (`UI-2`, `UI-3`) |
| 5 | `src/screens/DecksScreen.jsx` | create | List decks with card counts, create/delete custom decks, reset base deck, open deck detail (`REACT-1`, `REACT-6`, `UI-5`) |
| 6 | `src/screens/DeckDetailScreen.jsx` | create | Display a deck's cards in a searchable 2-column grid (`REACT-6`, `REACT-7`, `UI-1`) |
| 7 | `src/screens/DecksScreen.module.css` | create | Shared mobile-first styles for `DecksScreen` and `DeckDetailScreen` (`UI-1`, `UI-2`, `UI-7`) |
| 8 | `src/screens/SetupScreen.jsx` | modify | Add multi-deck chip selector defaulting to **Pachet de bază** and validate non-empty combined cards |
| 9 | `src/App.jsx` | modify | Load/save `decks` state, wire `"decks"` and `"deckDetail"` screens, and resolve active match cards from selected decks |

## Steps

### Step 1. Create pure deck engine (`src/engine/decks.js`)

Export `BASE_DECK_ID = "base"`, `BASE_DECK_NAME = "Pachet de bază"`, and pure functions (`JS-7`, `JS-8`):
- `createBaseDeck(bundledCards)`: returns `{ id: BASE_DECK_ID, name: BASE_DECK_NAME, isBase: true, cards: bundledCards.map(...) }`.
- `createCustomDeck(decks, name, idGenerator)`: trims `name`, rejects empty or case-insensitive duplicate (`ro-RO`) returning `{ decks, error }`, otherwise appends `{ id, name, isBase: false, cards: [] }`.
- `deleteDeck(decks, deckId)`: removes matching deck only if `!deck.isBase`.
- `resetBaseDeck(decks, bundledCards)`: replaces the `base` deck's `cards` with a fresh copy of `bundledCards`.
- `combineSelectedDeckCards(decks, selectedDeckIds)`: unions cards from matching decks, deduplicating by `card.word.trim().toLocaleLowerCase("ro-RO")`.
- `filterCardsByWord(cards, query)`: filters cards whose `word` contains trimmed `query` (`ro-RO`).

```javascript
export function combineSelectedDeckCards(decks, selectedDeckIds) {
  const idSet = new Set(selectedDeckIds);
  const seenWords = new Set();
  const combined = [];
  for (const deck of decks) {
    if (!idSet.has(deck.id)) continue;
    for (const card of deck.cards) {
      const key = card.word.trim().toLocaleLowerCase("ro-RO");
      if (seenWords.has(key)) continue;
      seenWords.add(key);
      combined.push(card);
    }
  }
  return combined;
}
```

### Step 2. Add deck persistence (`src/storage/storage.js`)

Add `decks: "taboo.v1.decks"` to `STORAGE_KEYS` (`DATA-5`). Implement `loadDecks(bundledCards, storage)` and `saveDecks(decks, storage)` wrapped in `try`/`catch` (`DATA-1`, `DATA-2`, `DATA-6`). If stored data is missing, malformed, wrong `schemaVersion`, or lacks a valid `base` deck, return `[createBaseDeck(bundledCards)]`.

```javascript
export function loadDecks(bundledCards, storage) {
  const fallback = [createBaseDeck(bundledCards)];
  const target = resolveStorage(storage);
  if (!target) return fallback;
  try {
    const parsed = JSON.parse(target.getItem(STORAGE_KEYS.decks) ?? "null");
    if (!isPlainObject(parsed) || parsed.schemaVersion !== SCHEMA_VERSION || !Array.isArray(parsed.decks)) {
      return fallback;
    }
    const valid = parsed.decks.filter(isValidStoredDeck);
    return valid.some((d) => d.id === BASE_DECK_ID) ? valid : fallback;
  } catch {
    return fallback;
  }
}
```

### Step 3. Persist `selectedDeckIds` in `src/engine/match.js`

In `createMatch(config, cards, options)`, store `selectedDeckIds: Array.isArray(config.selectedDeckIds) && config.selectedDeckIds.length > 0 ? [...config.selectedDeckIds] : ["base"]` inside `MatchState.config`. Existing `validateSetupConfig` and `createMatch` callers without `selectedDeckIds` continue to work unchanged.

### Step 4. Add `DecksScreen`, `DeckDetailScreen`, and `HomeScreen` entry

- In `HomeScreen.jsx`: add optional `onOpenDecks` prop and a secondary button **Pachete** (`UI-2`, `UI-3`).
- In `DecksScreen.jsx`: render header (**Înapoi**, `<h1>Pachete</h1>`), create-deck form (`<input>` + **Adaugă** button with Romanian error display), and `<ul role="list">` of decks keyed by `deck.id` (`REACT-6`). Each row has a button with deck name + card count (`N cărți`) to open `DeckDetailScreen`, plus **Resetează la implicit** (base deck) or **Șterge** (custom decks).
- In `DeckDetailScreen.jsx`: render header (**Înapoi**, deck name, card count), search `<input type="search">` (`Caută cuvânt...`), and a 2-column CSS grid of cards showing `card.word` and its 5 `card.tabooWords` as plain text nodes (`REACT-7`). Show an empty-state message when a deck has 0 cards or no search matches.

### Step 5. Add multi-deck selector to `SetupScreen.jsx` and wire `App.jsx`

- In `SetupScreen.jsx`: accept `decks` prop (defaulting to `[{ id: "base", name: "Pachet de bază", cards: [{ id: "default" }] }]` so existing tests without `decks` stay green). Add a **Pachete** `<fieldset>` with toggle chips (`aria-pressed`) showing deck name and card count, defaulting to `["base"]`. On submit, check that `selectedDeckIds` has at least one card across selected decks; otherwise show `"Selectează cel puțin un pachet cu cărți."`. Pass `selectedDeckIds` in `onStartMatch(config)`.
- In `App.jsx`: initialize `decks` state from `loadDecks(cards)`. Add `"decks"` and `"deckDetail"` screens with create/delete/reset handlers that update state and call `saveDecks`. Compute `activeMatchCards` from `combineSelectedDeckCards(decks, activeMatch?.config?.selectedDeckIds ?? [BASE_DECK_ID])` (falling back to `cards` if empty on resume) and pass it to `startRound` and `applyCardOutcome`; in `handleStartMatch`, pass `combineSelectedDeckCards(decks, config.selectedDeckIds)` to `createMatch`.

## Interfaces and data

- `Deck`: `{ id: string, name: string, isBase: boolean, cards: Card[] }`
- `localStorage` key `taboo.v1.decks`: `{ schemaVersion: 1, decks: Deck[] }`
- `MatchState.config.selectedDeckIds`: `string[]` (defaults to `["base"]`)
- New screens in `App`: `"decks"` (`DecksScreen`) and `"deckDetail"` (`DeckDetailScreen`)
- New runtime dependencies: none

## Tests

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | `test/decks.test.js` | `loadDecks` fallback on empty/corrupt storage, `saveDecks` round-trip, `createCustomDeck` validation, `deleteDeck` protects base, `resetBaseDeck`, `combineSelectedDeckCards` deduplication (`ro-RO`), `filterCardsByWord` | R1, R3, R4, R7 | new |
| T2 | `test/DecksScreen.test.jsx` | Home **Pachete** navigation, deck list with counts, create/delete custom deck persistence, base deck reset, opening `DeckDetailScreen` and filtering cards by word | R2, R3, R4, R5 | new |
| T3 | `test/SetupScreen.test.jsx` | Multi-deck selection in `SetupScreen`, blocking start when no non-empty deck is selected, passing `selectedDeckIds` to `onStartMatch` | R6 | existing (extend) |
| T4 | `test/App.test.jsx` | Existing full-app smoke tests + starting/resuming a match with selected decks | R7 | existing |

Commands: `npm test`, `npm run lint`, `npm run build` (all must pass with 0 errors and 0 warnings).

## Placeholders and tech debt

| Placeholder | Why | Removed by |
| --- | --- | --- |
| None | `DeckDetailScreen` renders a complete read-only card grid; editing/moving/deleting individual cards is cleanly deferred | `deck-card-editor` |

## Size

- Production code: about 285 changed/new lines of JS/JSX (+ ~75 lines CSS) in 9 files; new runtime dependencies: none
- Increment budget: fits (<= 300 lines JS/JSX, <= 10 files, 0 new runtime deps)

## Risks

- `localStorage` quota on very large custom decks: `saveDecks` wraps writes in `try`/`catch` (`DATA-6`) and returns `false` without crashing.
- Existing tests rendering `SetupScreen` without `decks` prop: default `decks` prop preserves full backward compatibility.
