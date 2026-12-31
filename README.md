# Taboo Pass & Play (PWA)

A mobile-first, offline-first Progressive Web App for playing the **Taboo** party game on a single phone passed from player to player — only one device is needed for the whole table. Built with React 19, Vite 8 and plain JavaScript (ES Modules); game UI, rules and card decks are in Romanian.

Planned increments are listed in `docs/ROADMAP.md`, and the complete game rules adapted for pass-and-play are in `docs/GAME_RULES.md`.

## Features

| Feature | Interface | Since |
| --- | --- | --- |
| Mobile-first app shell & design tokens | `AppShell` (`100dvh`, safe-area padding, `480px` max width), `#231F44`/`#DEAAA5`/`#7870AA` theme and 4 deck colors | `app-foundation` |
| Romanian Home screen & setup entry | **"Joc nou"** CTA navigating in memory to `SetupScreen` with **"Înapoi"** | `app-foundation` |
| Romanian starter deck & validator | 20 curated Romanian Taboo cards (`src/data/cards.ro.json`) + `validateDeck` (`src/data/validateDeck.js`) | `card-deck-and-storage` |
| Pure deck shuffle & draw engine | `shuffleDeck` (Fisher-Yates) and non-repeating `drawNextCard` with safe recycle (`src/engine/deck.js`) | `card-deck-and-storage` |
| Versioned `localStorage` adapter | `taboo.v1.settings` and `taboo.v1.activeMatch` load/save/clear with safe fallbacks (`src/storage/storage.js`) | `card-deck-and-storage` |
| Romanian match setup & initializer | `SetupScreen` (2–4 teams, unique colors, duration & end-condition presets, **Zar reguli** toggle) + pure `src/engine/match.js` | `game-setup` |
| Pass-the-phone handoff & active round | `HandoffScreen` (card-hiding), `ActiveRoundScreen` (`MM:SS` timer, warning progress bar, Taboo card, **Corect** `+1` / **Pas** `0` / **Tabu** `-1`) + pure `src/engine/round.js` | `core-round-gameplay` |
| Optional rule-changer die | **Aruncă zarul** on `HandoffScreen`, all 5 official faces (`src/engine/die.js`), active-rule banner, 2× timer, and per-team `+1` controls on **Ambele echipe** | `rule-changer-die` |
| Round summary, scoreboard & resume | `RoundSummaryScreen` (tap-to-correct outcomes + live scoreboard), `GameOverScreen` (winner or **Egalitate!**), live scoreboard on `HandoffScreen`, and **"Continuă jocul"** on `HomeScreen` | `round-summary-and-scoreboard` |
| Offline PWA & installability | `vite-plugin-pwa` manifest (`lang: "ro"`), local `192×192` & `512×512` PNG icons, Workbox offline precaching, and non-disruptive Home-only update banner (`src/pwa/registerPwa.js`) | `pwa-offline-support` |
| 3D playing cards & swipe animations | 3D layered playing-card deck on `ActiveRoundScreen` with directional swipe-away animations (**Tabu** left, **Pas** up, **Corect** right) and `prefers-reduced-motion` support | `card-3d-and-swipe-animations` |
| Tabu rubber chicken buzzer | Bundled local `public/sounds/taboo-buzzer.wav` precached for offline play and triggered via `src/audio/tabooSound.js` on **Tabu (`-1`)** press | `taboo-rubber-chicken-sound` |
| Active round pause menu | Corner **Pauză** button (`⏸`) freezing countdown, hiding card (`REACT-9`), with **Continuă runda**, **Reia runda de la început**, and **Meniu principal** | `round-pause-menu` |
| Direct card swipe gestures | Pointer Event drag-and-swipe on the active Taboo card (**Tabu** left, **Pas** up, **Corect** right) alongside existing buttons | `card-touch-swipe-gestures` |

## Requirements

- Node.js 22 or newer, with npm
- Git, and GitHub CLI (`gh`) for pull requests
- A modern browser (mobile or desktop DevTools mobile emulation) for manual and PWA checks

## Install, run and test

```bash
npm ci           # install locked dependencies
npm run dev      # start local dev server with HMR
npm run build    # build production bundle into dist/
npm run preview  # serve dist/ locally for manual mobile/PWA checks
npm test         # run Vitest + React Testing Library suite once
npm run lint     # run ESLint (--max-warnings 0)
```

### Manual mobile checks

1. Run `npm run build && npm run preview` and open the local URL in Chrome/Edge.
2. Check both desktop and DevTools mobile portrait (`390x844`) viewports: verify `100dvh` layout, `480px` centered column, readable contrast, proper Romanian diacritics, **"Joc nou"** → `Pregătire joc` → `HandoffScreen` → `ActiveRoundScreen` → `RoundSummaryScreen` (tap-to-correct + live scoreboard) → `GameOverScreen`, and **"Continuă jocul"** on Home.
3. Verify PWA offline installability: open DevTools → Application → Manifest & Service Workers, confirm `manifest.webmanifest` and `sw.js` are active, then switch DevTools Network → Offline and reload to play a full match offline.

## Development workflow

Every change is a task that goes through eight phases, each one a skill in `.agents/skills/`; the rules are in `AGENTS.md`. A task starts with `/task-scoping`, which takes the next roadmap item when it gets no request. The later phases (`/task-planning`, `/task-plan-critique`, `/task-development`, `/task-code-review`, `/task-testing`, `/task-gitops`, `/task-doc-updates`) find the task from the current branch. The files of a task are in `work/<slug>/` while it is open and in `work/done/<slug>/` after it is finished.
