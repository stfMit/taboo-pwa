# Data standards

Scope: local Romanian Taboo card datasets in `src/data/` and browser persistence in `src/storage/`. Rule IDs (`DATA-<n>`) are cited in plans, critiques and reviews.

## DATA-1. All persistence goes through the storage module

React components and game engine functions never read or write `window.localStorage` directly. All reads, writes and clears go through `src/storage/` so storage can be mocked in tests and evolved safely.

## DATA-2. Versioned schema with safe fallback

Every object saved to `localStorage` includes a numeric `schemaVersion`. When reading from storage, validate the parsed structure; if data is missing, malformed JSON or an unsupported version, discard it safely and return clean defaults without throwing.

```javascript
export function loadSettings(storage = window.localStorage) {
  try {
    const raw = storage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    if (parsed?.schemaVersion !== SCHEMA_VERSION) return DEFAULT_SETTINGS;
    return sanitizeSettings(parsed);
  } catch {
    return DEFAULT_SETTINGS;
  }
}
```

## DATA-3. Strict card dataset schema

Every Taboo card in `src/data/` must follow one plain JSON shape:
- `id`: unique non-empty string (e.g. `"rosu-001"`),
- `deckColor`: one of the allowed deck colors (`"rosu"`, `"albastru"`, `"verde"`, `"galben"`),
- `word`: non-empty Romanian target word,
- `tabooWords`: array of exactly 5 distinct, non-empty Romanian strings, none matching `word` case-insensitively.

Automated tests validate the entire bundled card deck against these rules so malformed or duplicate cards never ship.

## DATA-4. Non-repeating card draws with safe reshuffle

Track used card IDs per `deckColor` across rounds in a match so players never see the same card twice while unused cards remain. When a deck color runs out of unused cards, recycle the used pile for that color and reshuffle cleanly without crashing or repeating the immediately previous card.

## DATA-5. Namespaced storage keys

Keep settings and resumable match state under separate, versioned keys prefixed with `taboo.v1.` (for example `taboo.v1.settings` and `taboo.v1.activeMatch`). Clearing a finished match never erases user settings.

## DATA-6. Graceful handling of storage errors

Wrap every `localStorage` read and write in `try`/`catch`. If the browser blocks storage (private browsing mode, disabled cookies or exceeded quota), the game must continue playing in memory without crashing.

## DATA-7. Test data stays isolated

Unit and UI tests use small deterministic card fixtures and an isolated/cleared storage per test. Tests never depend on the full production deck order or mutate persistent browser state across test cases.
