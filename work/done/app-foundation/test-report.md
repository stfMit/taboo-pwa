---
task: app-foundation
artifact: test-report
round: 1
tested_commit: ed074da
verdict: pass
---

# Test report: app-foundation, round 1

## Environment

- Node.js `v24.17.0`, npm `11.13.0`, `Linux 6.18.33.1-microsoft-standard-WSL2 x86_64`, no backend/storage/external services; headless Chrome (`--headless=new`) against `vite preview` (`http://127.0.0.1:4173/`)

## Automated tests

- Clean install and test command (`npm ci && npm run build && npm run lint && npm test`): 5 passed, 0 failed, 0 skipped (2 test files; `npm ci` 330 packages, 0 vulnerabilities; `npm run build` 607ms; `npm run lint` 0 errors/warnings)

| Plan test | Exists | Result |
| --- | --- | --- |
| T1 (`test/foundation.test.js`) | yes | pass (2 tests) |
| T2 (`test/App.test.jsx`) | yes | pass |
| T3 (`test/App.test.jsx`) | yes | pass |
| T4 (`test/App.test.jsx`) | yes | pass |

## Acceptance criteria

| Requirement | Verified by | Result |
| --- | --- | --- |
| R1 (Vite + React ESM, npm scripts, `npm ci` + `npm run build`) | Clean install + `npm run build`, E1 | pass |
| R2 (ESLint 9 flat config, zero errors/warnings) | `npm run lint` | pass |
| R3 (Vitest + RTL + `user-event` + `jest-dom` + `jsdom`, exits without watch) | `npm test` (T1–T4) | pass |
| R4 (`tokens.css` `#231F44`/`#DEAAA5`/`#7870AA`, WCAG AA pairs, 4 deck colors, scales) | T1, E1 | pass |
| R5 (`AppShell`: `100dvh`, `env(safe-area-inset-*)`, `<main>`, `max-width: 480px`) | T1, T2, E1, E2, E3 | pass |
| R6 (Romanian Home screen, diacritics, **"Joc nou"** `>= 48px` + `touch-action: manipulation`, no **"Reguli"**) | T1, T2, E1, E2, E3 | pass |
| R7 (In-memory screen switcher: **"Joc nou"** -> setup placeholder -> **"Înapoi"** -> Home) | T3, T4 | pass |

## Exploratory checks

| ID | Action | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| E1 | `curl -i http://127.0.0.1:4173/` and inspect built `dist/assets/*.css` | HTTP 200, `<html lang="ro">`, `viewport-fit=cover`, `theme-color="#231F44"`, all palette/deck/touch/safe-area CSS rules present, zero external URLs | HTTP 200 with exact HTML meta tags and minified CSS containing all tokens, `100dvh`, `env(safe-area-inset-*)`, `max-width: 480px`, `touch-action: manipulation`, `user-select: none`, zero external URLs | pass |
| E2 | Headless Chrome `--dump-dom http://127.0.0.1:4173/` | React mounts `<main>`, `Pass & Play`, `Taboo`, Romanian intro with diacritics, **"Joc nou"**, no **"Reguli"** | Rendered exact DOM with proper Romanian diacritics (`toată`, `cuvântul`, `fără`, `să`, `rostești`) and single **"Joc nou"** button | pass |
| E3 | Headless Chrome screenshot at `1280x800` desktop viewport | Centered `480px` column on `#231F44` canvas, `#2E2958` surface card with `#7870AA` border, `#DEAAA5` primary CTA with dark `#231F44` text | Visually verified clean layout, centering, contrast, typography and diacritics | pass |
| E4 | `curl http://127.0.0.1:4173/unknown` against `vite preview` | Clean SPA fallback (HTTP 200, no server crash) | HTTP 200 returned cleanly | pass |

## Failures

| ID | Description | Steps to reproduce | Severity |
| --- | --- | --- | --- |
| None | | | |

## Known issues to record

| Description | Severity |
| --- | --- |
| None | |

## Decision

pass: continue with task-gitops.
