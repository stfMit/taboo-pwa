---
task: game-setup
artifact: pr
branch: game-setup
base: main
updated_commit: none
pr: https://github.com/stfMit/task-api/pull/3
---

# feat(game-setup): Romanian match setup screen and match initialization engine

## Summary

Replaces the temporary setup placeholder (`TD-app-foundation-1`) with a Romanian mobile-first match setup screen (`SetupScreen`) and a pure match-initialization engine (`src/engine/match.js`). Players can configure 2–4 teams with custom names and unique palette colors, choose round duration presets (default `60s`), pick a game end condition (`rounds`, `score`, or `time`), and start a persisted match ready for the first team's turn.

## Changes

- `src/engine/match.js`: pure setup constants, `validateSetupConfig` (2–4 teams, unique `ro-RO` case-insensitive names, unique palette colors, preset validation), and deterministic `createMatch` using `shuffleDeck`.
- `src/screens/SetupScreen.jsx` & `src/screens/SetupScreen.module.css`: Romanian setup UI with 2–4 team management, automatic color swapping on collision, duration & end-condition preset chips, `role="alert"` validation, and mobile-first `48px+` touch targets.
- `src/App.jsx` & `src/App.module.css`: wired `SetupScreen`, persisted `taboo.v1.activeMatch` and `taboo.v1.settings.defaultRoundSeconds` on start, removed `SetupPlaceholder` (`TD-app-foundation-1`), and added `HandoffPlaceholder` (`TD-game-setup-1`).
- `test/match.test.js` & `test/SetupScreen.test.jsx`: added unit and React Testing Library tests (T2–T7); existing `test/App.test.jsx` (T1) continues to pass unchanged.

## How to test

```bash
npm ci
npm test
npm run lint
npm run build
```

Manual check: run `npm run preview`, open in a mobile portrait viewport (`390x844`), tap **Joc nou**, add/remove teams (2–4), swap colors, verify blank/duplicate name validation, select duration and end condition, and tap **Începe jocul** to verify the Romanian handoff summary and `localStorage` persistence.

## Quality gates

| Gate | Task file | Result |
| --- | --- | --- |
| Plan critique | `critique.md`, round 1 | approved |
| Code review | `review.md`, round 1 | approved |
| Tests | `test-report.md`, round 1 | pass |

## Tech debt

- `TD-game-setup-1`: `HandoffPlaceholder` in `src/App.jsx` displays the initialized match summary until the real pass-the-phone handoff and active round screens are built (removed by `core-round-gameplay`).

## Follow-ups

- `core-round-gameplay`: replace `HandoffPlaceholder` (`TD-game-setup-1`) with the real pass-the-phone handoff and active round screens.
