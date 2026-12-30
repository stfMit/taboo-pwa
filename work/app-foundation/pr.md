---
task: app-foundation
artifact: pr
branch: app-foundation
base: main
updated_commit: none
pr: https://github.com/stfMit/task-api/pull/1
---

# feat(ui): add app foundation, design tokens and Romanian Home screen

## Summary

Sets up the Vite 8 + React 19 (plain JavaScript ESM) project with ESLint 9 flat config and Vitest 5 + React Testing Library (`jsdom`). Adds the custom palette design tokens (`#231F44`, `#DEAAA5`, `#7870AA`), four deck color pairs, mobile-first `AppShell` (`100dvh`, safe-area padding, `480px` max width), and the Romanian Home screen with a single **"Joc nou"** CTA navigating to an in-memory setup placeholder.

## Changes

- Tooling & scripts (`package.json`, `package-lock.json`, `vite.config.js`, `eslint.config.js`): configured ESM manifest, `dev`/`build`/`preview`/`test`/`lint` scripts, Vitest `jsdom` setup, and ESLint 9 flat config (`JS-10`).
- HTML shell & design tokens (`index.html`, `src/styles/tokens.css`, `src/styles/global.css`): configured `<html lang="ro">`, `viewport-fit=cover`, `theme-color`, WCAG AA palette pairs, four deck colors, typography/spacing/touch scales, and base reset.
- Layout & screens (`src/components/AppShell.*`, `src/screens/HomeScreen.*`, `src/App.*`, `src/main.jsx`): implemented mobile-first `AppShell`, Romanian Home screen with diacritics and **"Joc nou"** button (omitting **"Reguli"**), and in-memory navigation to `SetupPlaceholder` with **"Înapoi"**.
- Automated tests (`test/setup.js`, `test/foundation.test.js`, `test/App.test.jsx`): added RTL cleanup and tests T1–T4 covering design tokens, HTML attributes, Home screen landmark/copy/CTA, and click + keyboard navigation.

## How to test

```bash
npm ci
npm run lint
npm test
npm run build
npm run preview
```

Open the preview URL in a desktop viewport and a mobile portrait viewport (`390x844` in DevTools) to verify `100dvh` height, `480px` centering, `#231F44`/`#DEAAA5`/`#7870AA` contrast, proper Romanian diacritics, and **"Joc nou"** -> `Pregătire joc` -> **"Înapoi"** navigation.

## Quality gates

| Gate | Task file | Result |
| --- | --- | --- |
| Plan critique | `critique.md`, round 1 | approved |
| Code review | `review.md`, round 1 | approved |
| Tests | `test-report.md`, round 1 | pass |

## Tech debt

- `TD-app-foundation-1`: `SetupPlaceholder` in `src/App.jsx` replaces the real match setup screen until `game-setup`.

## Follow-ups

- `game-setup`: replace `SetupPlaceholder` (`TD-app-foundation-1`) with team, deck color, round duration and end-condition configuration.
- `in-app-rules-and-full-deck`: add the **"Reguli"** button to the Home screen and implement the Romanian rulebook screen.
