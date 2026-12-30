---
task: app-foundation
artifact: dev-log
plan_version: 1
round: 1
status: done
---

# Development log: app-foundation

One entry per increment, in commit order: a plan step, or a fix in a fix round. The code review reads the increments one by one, so each entry says what the reviewer needs to know about its commit.

## Increment 1: 1. Initialize package, Vite/Vitest config and ESLint flat config

- Commit: `487168e` chore(tooling): initialize vite, vitest and eslint config
- Changes:
  - `package.json`: initialized ESM package manifest with `dev`, `build`, `preview`, `test`, `lint` scripts and React 19 / Vite 8 / Vitest 5 / ESLint 9 dependencies
  - `package-lock.json`: generated reproducible lockfile via `npm install` (0 vulnerabilities)
  - `vite.config.js`: configured `@vitejs/plugin-react` and Vitest `jsdom` environment with `./test/setup.js`
  - `eslint.config.js`: configured ESLint 9 flat config (`@eslint/js`, `react`, `react-hooks`, `react-refresh`, `eqeqeq`, `prefer-const`, `no-var`, `react/prop-types: off`)
- Decisions: used exact dependency ranges from `plan.md` Interfaces and data; `npm run build` and `npm test` were deferred until `index.html`, entry source, and test files existed in Steps 2–4 (`npm run lint` passed with 0 errors/warnings).
- Tests: none in this step (test suite added in Step 4); verified `npm run lint` exits `0`.
- Review focus: ESLint flat config scoping (`react-refresh` limited to `src/**/*.{js,jsx}`, node+browser globals for configs/tests) and ESLint 9 pin for `eslint-plugin-react` compatibility.
- Deviation from the plan: none.

## Increment 2: 2. Create HTML shell and design tokens

- Commit: `53b42f3` feat(ui): add html shell, design tokens and global styles
- Changes:
  - `index.html`: added Romanian HTML5 shell (`lang="ro"`), `viewport-fit=cover`, `theme-color` (`#231F44`), title and `/src/main.jsx` module entry
  - `src/styles/tokens.css`: defined custom palette (`#231F44`, `#DEAAA5`, `#7870AA`), WCAG AA text/surface tokens, four deck color pairs, system font stack, typography/spacing/radius/touch-target scales
  - `src/styles/global.css`: added box-sizing reset, `100dvh` body defaults, button font inheritance, and `:focus-visible` outline
- Decisions: included explicit `--font-size-*`, `--space-*`, `--radius-*` and `--layout-max-width` tokens per `critique.md` suggestion so upcoming screens can reuse consistent scales (`UI-7`).
- Tests: none in this step (T1 verifies `index.html` and `tokens.css` in Step 4); verified `npm run lint` exits `0`.
- Review focus: WCAG AA contrast pairs in `tokens.css` (ensuring `#7870AA` is restricted to borders/large UI while `#5F578F` handles normal white text) and `viewport-fit=cover` + `lang="ro"` in `index.html`.
- Deviation from the plan: none.

## Increment 3: 3. Implement `AppShell`, `HomeScreen` and `App`

- Commit: `bd90922` feat(ui): implement AppShell, HomeScreen and screen navigation
- Changes:
  - `src/components/AppShell.jsx`: created mobile-first layout wrapper rendering semantic `<main>`
  - `src/components/AppShell.module.css`: styled `100dvh` flex shell with `env(safe-area-inset-*)` and centered `480px` max-width `<main>`
  - `src/screens/HomeScreen.jsx`: created Romanian Home screen with `Pass & Play` eyebrow, `Taboo` heading, intro copy, and single **"Joc nou"** CTA
  - `src/screens/HomeScreen.module.css`: styled Home card and `>= 56px` touch-safe primary button
  - `src/App.jsx`: added in-memory `screen` state (`"home"` | `"setup"`) and internal `SetupPlaceholder` (`TODO(TD-app-foundation-1)`)
  - `src/App.module.css`: styled `SetupPlaceholder` and `>= 48px` touch-safe **"Înapoi"** button using `--color-accent-secondary-strong`
  - `src/main.jsx`: mounted `<StrictMode><App /></StrictMode>` importing `tokens.css` and `global.css`
- Decisions: applied `critique.md` suggestions — added `display: flex; flex-direction: column;` on `.shell`, inner padding on `.main`, and `min-width: var(--touch-target-min)` on both buttons (`UI-2`). Used `--color-accent-secondary-strong` (`#5F578F`) for **"Înapoi"** button background so white text meets WCAG AA (`6.47:1`).
- Tests: none in this step (T2–T4 added in Step 4); verified `npm run lint` and `npm run build` exit `0`.
- Review focus: touch target sizing, `touch-action: manipulation` + `user-select: none` on controls (`UI-8`), Romanian diacritics, absence of **"Reguli"** button, and `TD-app-foundation-1` marker.
- Deviation from the plan: none.

## Increment 4: 4. Write Vitest setup and automated tests, then verify all gates

- Commit: `931b87f` test(ui): add vitest setup and foundation tests
- Changes:
  - `test/setup.js`: imported `@testing-library/jest-dom/vitest` and registered explicit `afterEach(() => cleanup())` (`TEST-5`)
  - `test/foundation.test.js`: added T1 verifying `tokens.css` palette/text/deck tokens and `index.html` Romanian/viewport/theme-color attributes
  - `test/App.test.jsx`: added T2–T4 testing `<main>` landmark, Home screen Romanian copy and diacritics, absence of **"Reguli"**, click navigation to/from `SetupPlaceholder`, and keyboard focus + Enter navigation
- Decisions: split T1 into two focused `it()` blocks (one for `tokens.css`, one for `index.html`) for clear failure diagnostics while keeping total suite lean (5 tests across 2 files).
- Tests:
  - T1 (`test/foundation.test.js`): verifies palette `#231F44`/`#DEAAA5`/`#7870AA`, accessible text pairs, 4 deck colors, `lang="ro"`, `viewport-fit=cover`, and `theme-color`
  - T2 (`test/App.test.jsx`): verifies `<main>`, `Taboo` heading, Romanian intro with diacritics, **"Joc nou"** button, and absence of **"Reguli"**
  - T3 (`test/App.test.jsx`): verifies clicking **"Joc nou"** opens `Pregătire joc` with **"Înapoi"**, and clicking **"Înapoi"** returns to Home
  - T4 (`test/App.test.jsx`): verifies keyboard Tab + Enter navigates between Home and `Pregătire joc`
- Review focus: `TEST-3` adherence (accessible queries and `userEvent`, no CSS class or internal state assertions) and explicit `cleanup()` in `test/setup.js` for `globals: false`.
- Deviation from the plan: none.

## Commands

| Command | Result |
| --- | --- |
| install: `npm ci` | 330 packages installed, 0 vulnerabilities, exit 0 |
| lint: `npm run lint` | no problems (0 errors, 0 warnings) |
| test: `npm test` | 5 passed, 0 failed (2 test files) |
| build: `npm run build` | succeeded in 595ms (`dist/` bundle generated) |

## Notes for testing

- Run `npm ci` (if dependencies are not installed), then `npm run build && npm run preview` to inspect the production bundle locally.
- Verify in mobile portrait (`390x844`) and desktop viewports that the app fills `100dvh`, centers within `480px`, renders `#231F44` / `#DEAAA5` / `#7870AA` palette with readable contrast, and shows Romanian copy with proper diacritics (`toată`, `cuvântul`, `fără`, `să`, `rostești`, `Pregătire`, `Înapoi`).
- Known placeholder (`TD-app-foundation-1`): clicking **"Joc nou"** navigates to a minimal Romanian setup placeholder (`Pregătire joc`) with **"Înapoi"**; team configuration and **"Reguli"** are intentionally deferred to upcoming tasks.
