# Architecture

## Overview

A mobile-first, offline-first Progressive Web App (PWA) for playing Taboo pass-and-play on a single phone. Built with React 19, Vite 8 and plain JavaScript (ES Modules), with zero backend: Romanian card decks live in local JSON datasets bundled into the app, and settings plus active match state persist in `localStorage`.

## Components

| Component | Location | Responsibility |
| --- | --- | --- |
| `App` | `src/App.jsx` | Root component holding in-memory `screen` state (`"home"` \| `"setup"` \| `"match"`) and `activeMatch` state with `localStorage` persistence |
| `AppShell` | `src/components/AppShell.jsx` | Mobile-first `100dvh` layout shell with `env(safe-area-inset-*)` padding and centered `480px` semantic `<main>` |
| `HomeScreen` | `src/screens/HomeScreen.jsx` | Romanian Home screen with branding, **"Joc nou"**, **"Continuă jocul"**, and **"Pachete"** entry |
| `DecksScreen` | `src/screens/DecksScreen.jsx` | Local deck library menu listing decks with counts, create/delete custom decks, and reset **Pachet de bază** |
| `DeckDetailScreen` | `src/screens/DeckDetailScreen.jsx` | Searchable 2-column card grid showing target word and 5 taboo words for any selected deck |
| `SetupScreen` | `src/screens/SetupScreen.jsx` | Romanian match setup screen (2–4 teams with unique colors, duration & end-condition presets, **Zar reguli** toggle, validation) |
| `HandoffScreen` | `src/screens/HandoffScreen.jsx` | Card-hiding pass-the-phone handoff screen (`REACT-9`) with live scoreboard, optional **Aruncă zarul**, and **"Începe runda"** |
| `ActiveRoundScreen` | `src/screens/ActiveRoundScreen.jsx` | Timed Taboo round screen with drift-corrected `MM:SS` timer, warning bar, active-rule banner, card display, and **Corect**/**Pas**/**Tabu** or per-team `+1` controls |
| `RoundSummaryScreen` | `src/screens/RoundSummaryScreen.jsx` | Post-round review with tap-to-correct outcome pills, live scoreboard, and next-team / finish action |
| `GameOverScreen` | `src/screens/GameOverScreen.jsx` | Final sorted leaderboard with winner (**Câștigător**) or **Egalitate!** and **"Joc nou"** / **"Înapoi la început"** |
| Design tokens & base styles | `src/styles/tokens.css`, `src/styles/global.css` | Custom palette (`#231F44`, `#DEAAA5`, `#7870AA`), WCAG AA pairs, 4 deck colors, scales, reset and focus ring |
| Romanian starter deck & validator | `src/data/cards.ro.json`, `src/data/validateDeck.js` | 20 curated Romanian Taboo cards (`TD-card-deck-and-storage-1`) and pure `ro-RO` schema validator |
| Deck engine | `src/engine/deck.js`, `src/engine/decks.js` | Pure Fisher-Yates `shuffleDeck`, `drawNextCard`, plus deck library CRUD, base reset, `ro-RO` word deduplication, and search |
| Match setup engine | `src/engine/match.js` | Pure `validateSetupConfig` and `createMatch` returning initial `MatchState` (`phase: "handoff"`) |
| Round gameplay engine | `src/engine/round.js` | Pure round transitions, tap-to-correct outcome cycling, equal-turn match-end detection, and winner calculation |
| Rule-changer die engine | `src/engine/die.js` | Pure `DIE_FACES` (5 official Romanian faces), `getDieFace`, and `rollRuleDie(rng)` |
| Storage adapter | `src/storage/storage.js` | Versioned `localStorage` persistence for `taboo.v1.settings` and `taboo.v1.activeMatch` with `try`/`catch` fallbacks |
| PWA update helper & manifest | `src/pwa/registerPwa.js`, `vite.config.js`, `public/icons/*.png` | `vite-plugin-pwa` offline precaching, Romanian Web App Manifest, local PNG icons, and non-disruptive Home-only update prompt |

Planned layering once increments begin:
- `src/engine/` — pure JavaScript game rules (deck shuffling/drawing, match reducer, scoring, rule-changer die effects, timer calculations); zero React or browser-API imports.
- `src/data/` — static Romanian Taboo card decks grouped by color (`rosu`, `albastru`, `verde`, `galben`) and dataset schema helpers.
- `src/storage/` — versioned `localStorage` adapter for user settings and resumable match state (`DATA-1`, `DATA-2`).
- `src/audio/` — Web Audio API buzzer/timer cues and optional haptic vibration wrapper (`UI-6`).
- `src/components/` and `src/screens/` — mobile-first React functional components for Home, Setup, Handoff + Die, Active Round, Round Summary, Scoreboard/Game Over and Rules.
- `src/styles/` — CSS custom properties (design tokens, team colors) and CSS Modules (`UI-7`).

## Data model

| Entity | Fields | Stored in |
| --- | --- | --- |
| `Card` | `id`, `word`, `tabooWords` (5 distinct Romanian strings) | `src/data/cards.ro.json` (static JSON) |
| `Settings` | `schemaVersion`, `soundEnabled`, `vibrationEnabled`, `defaultRoundSeconds` | `localStorage` (`taboo.v1.settings`) |
| `ActiveMatch` | `schemaVersion`, `match` (resumable match snapshot object including `selectedDeckIds`) | `localStorage` (`taboo.v1.activeMatch`) |
| `Decks` | `schemaVersion`, `decks` (`id`, `name`, `isBase`, `cards`) | `localStorage` (`taboo.v1.decks`) |

Planned entities:
- `Card`: `id`, `deckColor`, `word`, `tabooWords` (5 strings) — static JSON in `src/data/`.
- `Team`: `id`, `name`, `deckColor`, `score` — in-memory React state + `localStorage` match snapshot.
- `RoundEvent`: `cardId`, `word`, `outcome` (`"correct"` \| `"pass"` \| `"taboo"`), `scoringTeamId`, `penalizedTeamId` — recorded per round for post-round review and correction.
- `MatchState`: `phase` (`"setup"` \| `"handoff"` \| `"round"` \| `"summary"` \| `"gameover"`), `teams`, `activeTeamIndex`, `roundNumber`, `config`, `activeDieRule`, `usedCardIdsByColor`, `currentRound`, `matchElapsedMs` — persisted in `localStorage` under a versioned key.
- `Settings`: `soundEnabled`, `vibrationEnabled`, `defaultRoundSeconds` — persisted in `localStorage`.

## Main flow

To be described by the first gameplay increments. Target flow: player tap in a React screen → action dispatched to pure reducer in `src/engine/` → updated `MatchState` persisted via `src/storage/` → optional Web Audio / haptic feedback via `src/audio/` → screen re-renders.

## Decisions

| ID | Decision | Reason | Task |
| --- | --- | --- | --- |
| D1 | React + Vite + plain JavaScript (ES Modules), no TypeScript | Fast mobile-first PWA toolchain with zero type-compilation overhead (`JS-6`, `REACT-1`) | before the first task |
| D2 | 100% client-side, offline-first architecture (local JSON decks + `localStorage`, no backend) | Pass-and-play needs only one phone and must work anywhere without Internet (`PWA-2`, `PWA-3`) | before the first task |
| D3 | Pure game engine in `src/engine/` separated from React UI and browser side effects | Deterministic unit testing of scoring, timer math, deck draw and die rules (`JS-7`, `REACT-2`, `TEST-2`) | before the first task |
| D4 | Plain CSS / CSS Modules with CSS custom properties, no heavy UI library | Keeps bundle tiny for offline mobile load and stays within the increment budget (`UI-7`) | before the first task |
| D5 | Synthesized buzzer and timer cues with Web Audio API + optional `navigator.vibrate` | Zero external audio files to fetch; works offline with graceful fallback (`UI-6`, `PWA-3`) | before the first task |
| D6 | Vitest + React Testing Library (`jsdom`) for automated tests | Native integration with Vite for both pure engine tests and UI interaction tests (`TEST-1`) | before the first task |
| D7 | Romanian player-facing UI and cards; English code, docs and commits | Matches the Romanian Taboo rulebook while staying aligned with the English workflow skills (`UI-3`) | before the first task |
| D8 | In-memory React state screen switcher in `App` (no URL router) | Zero extra runtime dependencies and prevents accidental browser back/URL jumps during pass-and-play rounds | `app-foundation` |
| D9 | Single unified Romanian card deck without `deckColor` | Digital pass-and-play on one phone does not need physical 4-color card splits; keeps schema and deck draw simpler | `card-deck-and-storage` |
| D10 | Native React 19 controlled state (`useState`) for `SetupScreen` with 2–4 teams and preset chips | Zero extra runtime dependencies, fast mobile tap setup, and automatic color swapping keeps team colors unique | `game-setup` |
| D11 | Drift-corrected `setInterval(200)` + `Date.now()` countdown with no pause mechanic | Zero timer drift, clean `useEffect` teardown (`REACT-4`), deterministic Vitest fake-timer testing, and fast uninterrupted Taboo rounds | `core-round-gameplay` |
| D12 | Optional rule-changer die toggle in setup and no-penalty per-team `+1` buttons on **Ambele echipe** | Lets players opt out of the die and makes multi-team guessing single-tap with zero accidental point deductions | `rule-changer-die` |
| D13 | Direct score-delta recalculation on tap-to-correct and **Egalitate!** on tied final scores | Instant, exact score correction without event replay and clean match completion after equal turns | `round-summary-and-scoreboard` |
| D14 | `vite-plugin-pwa` `generateSW` with `registerType: "prompt"` and local PNG icons | Complete offline gameplay after first load and non-disruptive updates shown only on `HomeScreen` (`PWA-1`–`PWA-5`) | `pwa-offline-support` |
| D15 | Pure CSS 3D playing-card deck & directional swipe-away overlay (`aria-hidden`, `pointer-events: none`) | Zero external animation dependencies, 60fps GPU-composited motion, non-blocking rapid taps, and `prefers-reduced-motion` support | `card-3d-and-swipe-animations` |
| D16 | Versioned `localStorage` (`taboo.v1.decks`) for local decks + `ro-RO` target-word deduplication across selected decks | Zero new dependencies, synchronous API matching `src/storage/storage.js`, and prevents duplicate words when combining decks | `deck-library-and-selection` |
