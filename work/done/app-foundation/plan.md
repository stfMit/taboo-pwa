---
task: app-foundation
artifact: plan
version: 1
scope_version: 1
answers_critique_round: 0
---

# Plan: App foundation

## Summary

Bootstrap the Vite 8 + React 19 (plain JavaScript ESM) project with ESLint 9 flat config and Vitest 5 + React Testing Library (`jsdom`). Add the custom palette CSS design tokens (`#231F44`, `#DEAAA5`, `#7870AA`) and four deck colors, a mobile-first `AppShell` (`100dvh`, safe-area padding, `480px` max width), the Romanian Home screen with a single **"Joc nou"** CTA, and an in-memory screen switcher to a minimal Romanian setup placeholder view.

## Context

- `work/app-foundation/scope.md`: confirms R1–R7, toolchain versions, color anchors, and deferral of **"Reguli"** and setup configuration.
- `docs/ARCHITECTURE.md`: mandates plain JS ESM (`D1`), CSS Modules + `tokens.css` (`D4`), Vitest + RTL (`D6`), and Romanian UI / English code (`D7`).
- `docs/standards/`: drives `JS-6`/`JS-10`, `REACT-1`/`3`/`5`/`7`/`8`/`10`, `UI-1`/`2`/`3`/`5`/`7`/`8`, `PWA-3`/`6`, `TEST-1`/`3`/`4`/`5`/`8`, and `GIT-4`.
- `.gitignore`: already ignores `node_modules/`, `dist/`, `coverage/` and `.env*.local` (`GIT-4`).

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `package.json` | create | ESM package manifest, npm scripts (`AGENTS.md`), React runtime and dev toolchain |
| 2 | `package-lock.json` | create | Generated lockfile committed for reproducible `npm ci` (`GIT-4`) |
| 3 | `vite.config.js` | create | Vite React plugin + Vitest `jsdom` test config (`D1`, `TEST-1`) |
| 4 | `eslint.config.js` | create | ESLint 9 flat config with React, Hooks, Refresh and JS standards (`JS-10`) |
| 5 | `index.html` | create | `<html lang="ro">`, `viewport-fit=cover`, `theme-color`, `#root` mount (`UI-1`, `UI-3`) |
| 6 | `src/styles/tokens.css` | create | Palette (`#231F44`, `#DEAAA5`, `#7870AA`), WCAG text/surface pairs, scales, 4 deck colors (`UI-5`, `UI-7`) |
| 7 | `src/styles/global.css` | create | Box-sizing reset, system font defaults (`PWA-3`), focus-visible ring (`UI-5`) |
| 8 | `src/main.jsx` | create | React 19 `createRoot` entry importing `tokens.css`, `global.css` and `App` |
| 9 | `src/components/AppShell.jsx` | create | Mobile-first layout shell wrapping children in semantic `<main>` (`UI-1`, `UI-5`, `REACT-8`) |
| 10 | `src/components/AppShell.module.css` | create | `100dvh`, `env(safe-area-inset-*)` padding, `max-width: 480px` centered column (`UI-1`) |
| 11 | `src/screens/HomeScreen.jsx` | create | Romanian Home screen with branding, intro and **"Joc nou"** button (`UI-2`, `UI-3`, `UI-8`) |
| 12 | `src/screens/HomeScreen.module.css` | create | Home screen layout and primary CTA (`>= 56px`, `touch-action: manipulation`) |
| 13 | `src/App.jsx` | create | In-memory `screen` state (`"home"` \| `"setup"`) and `SetupPlaceholder` (`TD-app-foundation-1`) |
| 14 | `src/App.module.css` | create | Layout and **"Înapoi"** button styling (`>= 48px`) for `SetupPlaceholder` |
| 15 | `test/setup.js` | create | Vitest `jest-dom` matchers and `afterEach(cleanup)` (`TEST-1`, `TEST-5`) |
| 16 | `test/foundation.test.js` | create | Verifies `tokens.css` palette/deck tokens and `index.html` Romanian/viewport attributes |
| 17 | `test/App.test.jsx` | create | RTL + `userEvent` tests for `AppShell`, Home screen and screen switching (`TEST-3`) |

## Steps

### Step 1. Initialize package, Vite/Vitest config and ESLint flat config (R1, R2, R3)

Create `package.json` with `"type": "module"` and scripts `dev` (`vite`), `build` (`vite build`), `preview` (`vite preview`), `test` (`vitest run`), and `lint` (`eslint . --max-warnings 0`). Install runtime dependencies (`react@19.3.1`, `react-dom@19.3.1`) and dev dependencies listed under Interfaces and data, generating `package-lock.json`. Create `vite.config.js` using `defineConfig` from `"vitest/config"` with `@vitejs/plugin-react`, `test.environment = "jsdom"`, and `test.setupFiles = ["./test/setup.js"]`. Create `eslint.config.js` using native flat presets (`JS-10`), disabling `react/prop-types` (removed in React 19) and scoping `react-refresh` to `src/**/*.{js,jsx}`:

```javascript
import js from "@eslint/js";
import globals from "globals";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import { reactRefresh } from "eslint-plugin-react-refresh";

export default [
  { ignores: ["dist", "coverage", "node_modules"] },
  js.configs.recommended,
  react.configs.flat.recommended,
  react.configs.flat["jsx-runtime"],
  reactHooks.configs.flat.recommended,
  { ...reactRefresh.configs.vite(), files: ["src/**/*.{js,jsx}"] },
  {
    files: ["**/*.{js,jsx}"],
    settings: { react: { version: "detect" } },
    rules: { eqeqeq: ["error", "always"], "prefer-const": "error", "no-var": "error", "react/prop-types": "off" },
  },
  { files: ["src/**/*.{js,jsx}"], languageOptions: { globals: globals.browser } },
  { files: ["*.config.js", "test/**/*.{js,jsx}"], languageOptions: { globals: { ...globals.node, ...globals.browser } } },
];
```

### Step 2. Create HTML shell and design tokens (R4, R5, R6)

Create `index.html` with `<html lang="ro">`, `<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">`, `<meta name="theme-color" content="#231F44">`, `<title>Taboo Pass &amp; Play</title>`, `<div id="root">`, and `<script type="module" src="/src/main.jsx">`. Create `src/styles/tokens.css` with WCAG AA verified pairs (`>= 4.5:1`, `UI-5`), system UI font stack (`PWA-3`), spacing/radius/touch-target scales (`--touch-target-min: 48px`, `--touch-target-lg: 56px`), and the four deck colors (`UI-7`):

```css
:root {
  --color-bg-canvas: #231F44;        /* 15.5:1 with #FFFFFF */
  --color-bg-surface: #2E2958;       /* 13.3:1 with #FFFFFF */
  --color-accent-primary: #DEAAA5;   /* 7.7:1 with #231F44 */
  --color-accent-primary-hover: #E8BEB9;
  --color-accent-secondary: #7870AA; /* borders & large UI; 4.47:1 vs white */
  --color-accent-secondary-strong: #5F578F; /* 6.47:1 with #FFFFFF */
  --color-text-primary: #FFFFFF;
  --color-text-muted: #E6E2F5;       /* 12.2:1 on canvas, 10.5:1 on surface */
  --color-text-on-accent: #231F44;
  --color-deck-rosu: #C62828;        --color-deck-rosu-text: #FFFFFF;
  --color-deck-albastru: #1565C0;    --color-deck-albastru-text: #FFFFFF;
  --color-deck-verde: #2E7D32;       --color-deck-verde-text: #FFFFFF;
  --color-deck-galben: #F4C430;      --color-deck-galben-text: #231F44;
  --font-sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --touch-target-min: 48px;          --touch-target-lg: 56px;
}
```

Create `src/styles/global.css` for CSS reset (`box-sizing: border-box`, `margin: 0`), body background/color/font from tokens, button font inheritance, and a visible `:focus-visible` outline (`--color-accent-primary`, `UI-5`).

### Step 3. Implement `AppShell`, `HomeScreen` and `App` (R5, R6, R7)

- `src/components/AppShell.jsx` + `.module.css`: functional component (`REACT-1`, `REACT-10`) taking `{ children }`, rendering an outer flex wrapper (`min-height: 100dvh`, `padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)`) around `<main>` (`width: 100%; max-width: 480px; margin: 0 auto; flex: 1; display: flex; flex-direction: column;`).
- `src/screens/HomeScreen.jsx` + `.module.css`: takes `{ onStartNewGame }`, renders semantic `<section>` with eyebrow `Pass & Play`, `<h1>Taboo</h1>`, short Romanian intro (`"Un singur telefon pentru toată masa. Descrie cuvântul fără să rostești cuvintele interzise!"`) and a single `<button type="button">` labeled **"Joc nou"** (`min-height: var(--touch-target-lg)`, `touch-action: manipulation`, `user-select: none`, `UI-2`, `UI-3`, `UI-8`). Omit **"Reguli"**.
- `src/App.jsx` + `src/App.module.css`: single `useState("home")` (`REACT-3`, `REACT-5`), renders `<AppShell>` containing `<HomeScreen onStartNewGame={() => setScreen("setup")} />` when `"home"`, or internal `SetupPlaceholder` (`// TODO(TD-app-foundation-1): replace with SetupScreen in game-setup`) showing `<h1>Pregătire joc</h1>`, short Romanian notice, and `<button type="button">` **"Înapoi"** (`min-height: var(--touch-target-min)`, `touch-action: manipulation`, `user-select: none`) returning to `"home"`.
- `src/main.jsx`: imports `tokens.css`, `global.css`, mounts `<StrictMode><App /></StrictMode>` via `createRoot`.

### Step 4. Write Vitest setup and automated tests, then verify all gates (R1–R7)

Create `test/setup.js` importing `"@testing-library/jest-dom/vitest"` and registering `afterEach(() => cleanup())` (`TEST-5`). Create `test/foundation.test.js` and `test/App.test.jsx` covering T1–T4. Run `npm ci`, `npm run lint`, `npm test`, and `npm run build` and confirm all exit with code `0`.

## Interfaces and data

- Screens & actions:
  - Home (`screen === "home"`): displays branding, Romanian intro, and **"Joc nou"** -> transitions to `"setup"`.
  - Setup placeholder (`screen === "setup"`): displays placeholder heading/copy and **"Înapoi"** -> transitions to `"home"`.
- Component props (`REACT-10`): `AppShell({ children })`, `HomeScreen({ onStartNewGame })`.
- Runtime dependencies (core framework pair per `AGENTS.md`): `react@^19.3.1`, `react-dom@^19.3.1`.
- Dev dependencies: `vite@^8.4.6`, `@vitejs/plugin-react@^6.4.0`, `vitest@^5.1.2`, `@testing-library/react@^16.3.3`, `@testing-library/user-event@^14.6.15`, `@testing-library/jest-dom@^8.0.0`, `jsdom@^31.3.0`, `eslint@^9.39.5`, `@eslint/js@^9.39.5`, `eslint-plugin-react@^7.37.5`, `eslint-plugin-react-hooks@^7.1.1`, `eslint-plugin-react-refresh@^0.5.8`, `globals@^17.15.1`.

## Tests

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | `test/foundation.test.js` | `tokens.css` defines `#231F44`/`#DEAAA5`/`#7870AA`, accessible text pairs and all 4 deck colors; `index.html` sets `lang="ro"` and `viewport-fit=cover` | R4, R5, R6 | new |
| T2 | `test/App.test.jsx` | Renders `<main>` landmark, Romanian Home heading/intro with diacritics, **"Joc nou"** button, and no **"Reguli"** button | R5, R6 | new |
| T3 | `test/App.test.jsx` | Clicking **"Joc nou"** displays setup placeholder with **"Înapoi"**, and clicking **"Înapoi"** restores Home | R7 | new |
| T4 | `test/App.test.jsx` | Keyboard focus + Enter navigates between Home and setup placeholder cleanly | R6, R7 | new |

Commands:
- `npm ci` -> installs locked dependencies cleanly with exit code `0` (R1).
- `npm run lint` -> `eslint . --max-warnings 0` exits `0` with zero errors/warnings (R2).
- `npm test` -> `vitest run` passes T1–T4 once without watch mode, exit `0` (R3).
- `npm run build` -> Vite outputs clean production bundle to `dist/`, exit `0` (R1).
- `npm run preview` -> manual check in `390x844` portrait and desktop viewports for `100dvh`, `max-width: 480px`, safe-area padding, contrast and diacritics (`R5`, `R6`, `TEST-8`).

## Placeholders and tech debt

| Placeholder | Why | Removed by |
| --- | --- | --- |
| `SetupPlaceholder` in `src/App.jsx` (`TD-app-foundation-1`) | Setup form and team management are out of scope for foundation | `game-setup` |

## Size

- Production code: about 240 changed lines in 10 files (`index.html`, `src/main.jsx`, `src/App.jsx`, `src/App.module.css`, `src/styles/tokens.css`, `src/styles/global.css`, `src/components/AppShell.{jsx,module.css}`, `src/screens/HomeScreen.{jsx,module.css}`); plus 3 tooling config files (`package.json`, `vite.config.js`, `eslint.config.js`), 1 generated `package-lock.json`, and 3 test files; new runtime dependencies: `react` + `react-dom` (core framework pair per `AGENTS.md`).
- Increment budget: fits (`<= 300` production lines, `<= 10` production files).

## Risks

- `eslint-plugin-react@7.37.5` peer dependency rejects ESLint 10: pin `eslint@^9.39.5` and `@eslint/js@^9.39.5`.
- `#7870AA` with white text is 4.47:1 (below 4.5:1): restrict `--color-accent-secondary` to borders/large decorative elements and use `--color-accent-secondary-strong` (`#5F578F`, 6.47:1) for normal text (`UI-5`).
- Vitest with `globals: false` skips automatic RTL DOM cleanup: call `afterEach(() => cleanup())` in `test/setup.js` (`TEST-5`).

## Changes since the previous version

Initial version.
