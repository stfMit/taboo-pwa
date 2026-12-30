---
task: app-foundation
artifact: scope
version: 1
status: confirmed
branch: app-foundation
roadmap_item: app-foundation
---

# Scope: App foundation

## Goal

Set up the Vite + React (plain JavaScript) project with ESLint, Vitest + React Testing Library, mobile-first layout shell, custom palette design tokens (`#231F44`, `#DEAAA5`, `#7870AA`), and the Romanian Home screen so players can open the app on mobile or desktop and navigate into the setup entry point.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | Configure Vite + React (plain JS ESM) project and npm scripts (`dev`, `build`, `preview`, `test`, `lint`) with `package-lock.json`. | Given dependencies installed with `npm ci`, when `npm run build` executes, then Vite produces a clean production bundle in `dist/` and exits with code `0`. |
| R2 | Configure ESLint flat config (`eslint.config.js`) with `@eslint/js`, `eslint-plugin-react`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `eqeqeq`, `prefer-const` and `no-var` (`JS-10`). | Given the codebase, when `npm run lint` executes, then ESLint exits with code `0` with zero errors and zero warnings. |
| R3 | Configure Vitest with React Testing Library, `@testing-library/user-event`, `@testing-library/jest-dom` and `jsdom` (`TEST-1`). | Given the automated test suite, when `npm test` executes, then Vitest runs all tests once without watch mode and exits with code `0`. |
| R4 | Define shared CSS custom properties in `src/styles/tokens.css` built around `#231F44`, `#DEAAA5` and `#7870AA`, accessible text tokens (>= 4.5:1 contrast), spacing/typography scales and the four deck color tokens (`rosu`, `albastru`, `verde`, `galben`) (`UI-5`, `UI-7`). | Given the app styles loaded, when the root tokens are inspected, then the `#231F44`/`#DEAAA5`/`#7870AA` theme tokens, deck color tokens and accessible text/surface pairs are defined in `src/styles/tokens.css`. |
| R5 | Implement a mobile-first `AppShell` layout with `100dvh`, `env(safe-area-inset-*)` padding, semantic `<main>` landmark and `max-width: 480px` centering on wide viewports (`UI-1`, `UI-5`). | Given the app opened on a portrait phone (`390x844`) or desktop viewport, when `AppShell` renders, then content fits inside `100dvh` with safe-area padding and stays centered within `480px`. |
| R6 | Implement the Romanian Home screen (`<html lang="ro">`) showing the Taboo branding, short Romanian intro and a single primary **"Joc nou"** button (`>= 48px` touch target, `touch-action: manipulation`), omitting **"Reguli"** for now (`UI-2`, `UI-3`, `UI-8`). | Given a user loads the app, when the Home screen renders, then Romanian copy with proper diacritics (`ă, â, î, ș, ț`) and an accessible **"Joc nou"** button appear, and no "Reguli" button is present. |
| R7 | Implement a lightweight React state screen switcher in `App` linking **"Joc nou"** to a minimal Romanian setup placeholder view with an **"Înapoi"** button back to Home. | Given a user is on the Home screen, when they activate **"Joc nou"** and then **"Înapoi"**, then the placeholder setup view displays and returning restores the Home screen cleanly in memory. |

## Out of scope

- Card deck JSON datasets, shuffling engine and `localStorage` adapter (`card-deck-and-storage`).
- Match configuration form and team management (`game-setup`).
- In-app Romanian rules screen and **"Reguli"** Home button (`in-app-rules-and-full-deck`).
- Active round gameplay, timer, buzzer audio/haptics, rule-changer die and scoreboard (roadmap #4–#7).
- Web App Manifest, app icons and Service Worker precaching (`pwa-offline-support`).

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| Vite 8 + React 19 (plain JS ESM) | Matches `D1`, fast HMR/build, zero TS overhead, compatible with `vite-plugin-pwa` and Vitest 5 | No compile-time type checking | chosen |
| Next.js / Preact | SSR or smaller runtime | Overkill for client-only offline PWA or diverges from `D1`/`REACT-1` | rejected |
| Vitest 5 + RTL + `jsdom` | Native Vite pipeline, strict W3C DOM fidelity, required by `TEST-1`/`D6` | Slightly heavier than `happy-dom` | chosen |
| Jest or Vitest + `happy-dom` | Jest is familiar; `happy-dom` is faster | Jest adds extra ESM/JSX config; `happy-dom` has Web API edge-case gaps and diverges from `TEST-1` | rejected |
| ESLint 9 flat config + React plugins | Required by `JS-10`, full `eslint-plugin-react` + `react-hooks` + `react-refresh` support | Slower than Biome; ESLint 10 blocked by `eslint-plugin-react@7.37.5` peer dep | chosen |
| Biome | Very fast unified linter/formatter | Lacks `eslint-plugin-react-refresh` equivalent and diverges from `JS-10` | rejected |
| Plain CSS Modules + `tokens.css` | Zero runtime overhead, Vite-native, required by `D4`/`UI-7` | More CSS files than utility classes | chosen |
| Tailwind CSS | Fast responsive utility styling | Adds build dependency and diverges from `D4`/`UI-7` | rejected |
| React state screen switcher | Zero extra runtime deps, prevents accidental URL jumps mid-round | No deep-link URLs per screen (unneeded for single-phone pass-and-play) | chosen |

Sources:

- https://vite.dev/
- https://react.dev/
- https://vitest.dev/
- https://testing-library.com/docs/react-testing-library/intro/
- https://eslint.org/docs/latest/use/configure/configuration-files

## Constraints and assumptions

- Node.js `>=22` (verified `v24.17.0` / npm `11.13.0` locally).
- Runtime dependencies limited to `react@19.x` and `react-dom@19.x` (counting together as the core framework in `app-foundation` per `AGENTS.md`).
- Dev toolchain pinned cleanly via `package-lock.json`: `vite@^8`, `@vitejs/plugin-react@^6`, `vitest@^5`, `@testing-library/react@^16`, `@testing-library/user-event@^14`, `@testing-library/jest-dom@^8`, `jsdom@^31`, `eslint@^9` (`9.39.x`, required for `eslint-plugin-react@7.37.x`), `@eslint/js@^9`, `eslint-plugin-react@^7`, `eslint-plugin-react-hooks@^7`, `eslint-plugin-react-refresh@^0.5`, `globals@^17`.
- Zero external CDN fonts or runtime network assets (`PWA-3`); use system UI sans-serif font stack supporting Romanian diacritics.
- Color theme anchors: `#231F44` (deep indigo background/ink; 15.5:1 with white), `#DEAAA5` (dusty rose primary accent; 7.7:1 with `#231F44`), `#7870AA` (lavender secondary accent/border/large UI; 4.47:1 with white, so normal-size text uses >= 4.5:1 pairs per `UI-5`).

## Impact

- Code areas touched: `package.json`, `package-lock.json`, `index.html`, `vite.config.js`, `eslint.config.js`, `src/main.jsx`, `src/App.jsx`, `src/styles/tokens.css`, `src/styles/global.css`, `src/components/AppShell.*`, `src/screens/HomeScreen.*`, `test/`.
- Blast radius: low (greenfield project foundation; no existing code affected).
- Increment budget: fits (~150–220 production lines across <=10 production files, core React runtime only).

## Split and placeholders

- Placeholder: minimal Romanian setup placeholder view shown when tapping **"Joc nou"** (`TODO(TD-app-foundation-1)`), replaced by the real setup screen in `game-setup`.

## Follow-ups

- `game-setup`: replace the setup placeholder view (`TD-app-foundation-1`) with team, deck color, round duration and end-condition configuration.
- `in-app-rules-and-full-deck`: add the **"Reguli"** button to the Home screen and implement the Romanian rulebook screen.

## Open questions

- None
