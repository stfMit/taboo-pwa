---
task: game-setup
artifact: plan
version: 1
scope_version: 1
answers_critique_round: 0
---

# Plan: Game setup & match initialization

## Summary

Replace `SetupPlaceholder` (`TD-app-foundation-1`) with a Romanian mobile-first `SetupScreen` and a pure match-initialization engine (`src/engine/match.js`). Players configure 2–4 teams (custom names + unique palette colors), round duration presets (default `60s`), and game end-condition presets (`rounds`, `score`, or `time`). Submitting validates the config, shuffles the unified deck, persists `activeMatch` and `defaultRoundSeconds`, and navigates to a minimal Romanian `HandoffPlaceholder` (`TD-game-setup-1`).

## Context

- `src/engine/deck.js`: exports `shuffleDeck(cards, rng)` to reuse for initial `deckOrder`.
- `src/data/cards.ro.json`: 20-card unified Romanian starter deck (no `deckColor`, per Architecture D9).
- `src/storage/storage.js`: exports `loadSettings`, `saveSettings`, `saveActiveMatch`.
- `src/App.jsx` & `test/App.test.jsx`: `App.test.jsx` (T3, T4) expects heading `Pregătire joc` and `"Înapoi"` as the first focusable button on the setup screen (`TEST-7`).
- `src/styles/tokens.css`: defines `--color-deck-rosu/albastru/verde/galben`, `--touch-target-min: 48px`, and WCAG AA palette tokens.

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `src/engine/match.js` | create | Pure setup constants, `validateSetupConfig`, and `createMatch` (`JS-7`, `REACT-2`) |
| 2 | `src/screens/SetupScreen.jsx` | create | Romanian match setup UI with 2–4 teams, presets, and validation (`REACT-1`, `UI-3`) |
| 3 | `src/screens/SetupScreen.module.css` | create | Mobile-first CSS Module styles using design tokens (`UI-1`, `UI-2`, `UI-7`) |
| 4 | `src/App.jsx` | modify | Wire `SetupScreen`, persistence on start, and `HandoffPlaceholder` (`TD-game-setup-1`) |
| 5 | `src/App.module.css` | modify | Add styles for `HandoffPlaceholder` match summary |
| 6 | `test/match.test.js` | create | Pure unit tests for `validateSetupConfig` and `createMatch` (`TEST-2`) |
| 7 | `test/SetupScreen.test.jsx` | create | RTL UI tests for setup controls, validation, persistence, and handoff (`TEST-3`) |

## Steps

### Step 1. Create pure match-initialization engine (`src/engine/match.js`)

Export constants: `TEAM_COLORS` (`["rosu", "albastru", "verde", "galben"]`), `MIN_TEAMS = 2`, `MAX_TEAMS = 4`, `ROUND_DURATION_PRESETS = [30, 60, 90, 120]`, and `END_CONDITION_PRESETS = { rounds: [3, 5, 7], score: [15, 25, 40], time: [15, 30, 45] }`.

Implement `validateSetupConfig(config)` returning `{ valid, errors }` with Romanian error messages:
- `teams` length in `[2, 4]`, every trimmed name non-empty, no duplicate names (`name.trim().toLocaleLowerCase("ro-RO")`), every color in `TEAM_COLORS` and unique across teams.
- `roundDurationSeconds` in `ROUND_DURATION_PRESETS`.
- `endCondition.type` in `["rounds", "score", "time"]` and `endCondition.value` in `END_CONDITION_PRESETS[type]`.

Implement `createMatch(config, cards, { rng = Math.random } = {})` (`JS-7`, `JS-8`):
```javascript
export function createMatch(config, cards, { rng = Math.random } = {}) {
  const { valid, errors } = validateSetupConfig(config);
  if (!valid) {
    throw new Error(errors[0] ?? "Configurația jocului este invalidă.");
  }
  if (!Array.isArray(cards) || cards.length === 0) {
    throw new Error("Pachetul de cărți nu poate fi gol.");
  }
  const deckOrder = shuffleDeck(cards, rng).map((card) => card.id);
  return {
    phase: "handoff",
    teams: config.teams.map((t, idx) => ({
      id: t.id ?? `team-${idx + 1}`,
      name: t.name.trim(),
      color: t.color,
      score: 0
    })),
    activeTeamIndex: 0,
    roundNumber: 1,
    config: {
      roundDurationSeconds: config.roundDurationSeconds,
      endCondition: { ...config.endCondition }
    },
    deckOrder,
    usedCardIds: [],
    currentRound: null,
    matchElapsedMs: 0
  };
}
```

### Step 2. Create `SetupScreen` (`src/screens/SetupScreen.jsx` and `.module.css`)

- Props: `{ initialRoundSeconds, onBack, onStartMatch }` (`REACT-10`).
- State (`REACT-1`, `REACT-3`):
  - `teams`: initialized with 2 teams (`id: "team-1"`, `name: "Echipa 1"`, `color: "rosu"`; `id: "team-2"`, `name: "Echipa 2"`, `color: "albastru"`), plus a `nextId` counter ref/state so added teams get stable IDs (`REACT-6`).
  - `roundDurationSeconds`: initialized from `ROUND_DURATION_PRESETS.includes(initialRoundSeconds) ? initialRoundSeconds : 60`.
  - `endType`: `"rounds"` (default), `endValue`: `5` (switching `endType` resets `endValue` to its default: `5`, `25`, or `30`).
  - `error`: `null` (cleared on edit; set from `validateSetupConfig` on invalid submit).
- Header: place `<button type="button" onClick={onBack}>Înapoi</button>` first, then `<h1>Pregătire joc</h1>` so `App.test.jsx` T4 keyboard tab order stays intact (`TEST-7`).
- Team rows (`key={team.id}`): color dot/selector (picking a color already used by another team swaps their colors so uniqueness is always preserved), accessible `<input aria-label={...}>` for name, and remove button (`Șterge`, hidden/disabled when `teams.length <= 2`). Add button (`+ Adaugă echipă`) disabled/hidden at 4 teams.
- Preset chip groups (`role="group"` + `aria-pressed`) for round duration (`30s`, `60s`, `90s`, `120s`), end condition type (**Runde / echipă**, **Scor țintă**, **Timp total**), and end condition value.
- Submit button: **"Începe jocul"** (`min-height: var(--touch-target-lg)`). On submit, run `validateSetupConfig`; if invalid, render `<p role="alert">{error}</p>`; if valid, call `onStartMatch(config)`.
- CSS Module (`UI-1`, `UI-2`, `UI-7`, `UI-8`): all buttons `>= 48px` height, `touch-action: manipulation`, `user-select: none`, color swatches mapped to `tokens.css` variables.

### Step 3. Wire `App.jsx` and `HandoffPlaceholder` (`src/App.jsx`, `src/App.module.css`)

- Remove `SetupPlaceholder` (`TD-app-foundation-1`).
- Hold `screen` (`"home" | "setup" | "handoff"`) and `activeMatch` (`null` or `MatchState`) in `App`.
- In `handleStartMatch(config)`:
  - Call `createMatch(config, cards)` (importing `cards` from `./data/cards.ro.json`).
  - Call `saveActiveMatch(match)` and `saveSettings({ ...loadSettings(), defaultRoundSeconds: config.roundDurationSeconds })`.
  - Set `activeMatch` and `screen = "handoff"`.
- Render `HandoffPlaceholder` (`// TODO(TD-game-setup-1): replace with HandoffScreen in core-round-gameplay`) showing `Urmează: <activeTeam.name>`, team list, duration/end-condition summary, and **"Înapoi la început"** button returning to `"home"`.

### Step 4. Write tests (`test/match.test.js`, `test/SetupScreen.test.jsx`)

Follow `TEST-2`, `TEST-3`, `TEST-4`, `TEST-5`: clear `localStorage` in `beforeEach`, pass deterministic `rng` to `createMatch`, and query UI by accessible roles/labels.

## Interfaces and data

- `validateSetupConfig(config) -> { valid: boolean, errors: string[] }`
- `createMatch(config, cards, { rng }) -> MatchState`
- `SetupScreen({ initialRoundSeconds, onBack, onStartMatch })`
- `localStorage`: writes `taboo.v1.activeMatch` (`MatchState`) and updates `taboo.v1.settings.defaultRoundSeconds`.
- New runtime dependencies: none.

## Tests

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | `test/App.test.jsx` | Home renders, navigates to `Pregătire joc` and back via click and keyboard | R1 | existing |
| T2 | `test/match.test.js` | `createMatch` returns deterministic initial `MatchState` with shuffled `deckOrder` and `score: 0` | R6 | new |
| T3 | `test/match.test.js` | `validateSetupConfig` rejects `<2` / `>4` teams, blank/duplicate (`ro-RO`) names, duplicate colors, invalid presets | R2, R5, R6 | new |
| T4 | `test/SetupScreen.test.jsx` | Adding/removing teams enforces 2–4 bounds with unique colors; swapping colors keeps uniqueness | R2 | new |
| T5 | `test/SetupScreen.test.jsx` | Round duration initializes from saved settings (`60s` default) and updates on preset click; end condition switches modes and values | R3, R4 | new |
| T6 | `test/SetupScreen.test.jsx` | Blank or duplicate team name blocks submit and shows Romanian `alert` | R5 | new |
| T7 | `test/SetupScreen.test.jsx` | Valid **"Începe jocul"** persists `activeMatch` & `defaultRoundSeconds` and renders `HandoffPlaceholder` summary | R7 | new |

Commands: `npm test`, `npm run lint`, `npm run build` (all must exit 0 with zero warnings/errors).

## Placeholders and tech debt

| Placeholder | Why | Removed by |
| --- | --- | --- |
| `HandoffPlaceholder` (`TD-game-setup-1`) in `src/App.jsx` | Real pass-the-phone handoff and active round gameplay are in the next roadmap increment | `core-round-gameplay` |

## Size

- Production code: about 240 changed lines in 5 files; new runtime dependencies: none.
- Increment budget: fits (limit: 300 lines, 10 files, 1 runtime dependency).

## Risks

- `App.test.jsx` keyboard navigation test (T4) assumes `"Înapoi"` is the first focusable element on the setup screen: mitigated by placing `"Înapoi"` first in `SetupScreen`'s `<header>`.
- Color picker collision when 4 teams are active: mitigated by swapping colors between the two teams when selecting a color already in use.
