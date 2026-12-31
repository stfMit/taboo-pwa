---
task: game-setup
artifact: dev-log
plan_version: 1
round: 1
status: done
---

# Development log: game-setup

## Increment 1: 1. Create pure match-initialization engine

- Commit: `e9dacc2` feat(engine): add match setup validation and initializer
- Changes:
  - `src/engine/match.js`: added setup constants (`TEAM_COLORS`, `TEAM_COLOR_LABELS`, `MIN_TEAMS`, `MAX_TEAMS`, `ROUND_DURATION_PRESETS`, `END_CONDITION_PRESETS`, `END_CONDITION_DEFAULTS`), `validateSetupConfig`, and `createMatch`.
  - `test/match.test.js`: added unit tests T2 and T3 for `createMatch` and `validateSetupConfig`.
- Decisions: exported `TEAM_COLOR_LABELS` and `END_CONDITION_DEFAULTS` from `src/engine/match.js` so `SetupScreen` and `HandoffPlaceholder` share a single source of truth.
- Tests: T2 (`createMatch` deterministic `MatchState` with shuffled `deckOrder` and `score: 0`), T3 (`validateSetupConfig` rejects `<2`/`>4` teams, blank/duplicate `ro-RO` names, duplicate colors, invalid presets, empty deck).
- Review focus: `ro-RO` case-insensitive duplicate name check and immutability of returned `MatchState`.
- Deviation from the plan: none.

## Increment 2: 2. Create `SetupScreen`

- Commit: `4745217` feat(ui): add Romanian match setup screen
- Changes:
  - `src/screens/SetupScreen.jsx`: implemented Romanian setup form with 2–4 teams, color swapping, duration presets, end-condition presets, and `role="alert"` validation.
  - `src/screens/SetupScreen.module.css`: added mobile-first CSS Module styles using `tokens.css` (`>= 48px` touch targets, `touch-action: manipulation`, `user-select: none`).
- Decisions: placed `"Înapoi"` as the first focusable control in `<header>` to preserve `App.test.jsx` T4 keyboard focus order; used `useRef(3)` for monotonically increasing `team-<n>` IDs (`REACT-6`).
- Tests: covered by T4–T7 in Increment 4.
- Review focus: color-swap logic when selecting a color already held by another team; accessibility attributes (`aria-label`, `aria-pressed`, `role="alert"`).
- Deviation from the plan: none.

## Increment 3: 3. Wire `App.jsx` and `HandoffPlaceholder`

- Commit: `af1d2cb` feat(app): wire SetupScreen, persistence and handoff placeholder
- Changes:
  - `src/App.jsx`: replaced `SetupPlaceholder` (`TD-app-foundation-1`) with `SetupScreen`, persisted `activeMatch` and `defaultRoundSeconds` on start, and added `HandoffPlaceholder` (`TD-game-setup-1`).
  - `src/App.module.css`: added `.summaryList` styling for `HandoffPlaceholder`.
- Decisions: followed critique suggestion by reading `loadSettings().defaultRoundSeconds` when rendering `SetupScreen` so a newly saved duration applies on subsequent matches in the same session.
- Tests: existing `test/App.test.jsx` (T1) passes unchanged; full flow tested in Increment 4.
- Review focus: persistence order (`saveActiveMatch`, `saveSettings`) and `TD-game-setup-1` placeholder marker.
- Deviation from the plan: none.

## Increment 4: 4. Write `SetupScreen` UI tests

- Commit: `fca6efb` test(ui): add SetupScreen and match start flow tests
- Changes:
  - `test/SetupScreen.test.jsx`: added RTL interaction tests T4–T7 covering team bounds & color swap, duration/end-condition presets, blank/duplicate name validation, and persistence + handoff summary.
- Decisions: none.
- Tests: T4, T5, T6, T7.
- Review focus: `localStorage.clear()` isolation in `beforeEach` and accessible role/label queries (`TEST-3`, `TEST-5`).
- Deviation from the plan: none.

## Commands

| Command | Result |
| --- | --- |
| test: `npm test` | 22 passed, 0 failed (6 test files) |
| lint: `npm run lint` | no problems (0 errors, 0 warnings) |
| build: `npm run build` | succeeded (`dist/` built in 646ms) |

## Notes for testing

- Run `npm run build && npm run preview` and test on mobile portrait (`390x844`): tap **Joc nou**, add/remove teams (2–4), swap colors, test blank/duplicate name errors, change duration/end condition, and tap **Începe jocul** to verify the Romanian handoff summary and `localStorage` persistence (`taboo.v1.activeMatch`, `taboo.v1.settings`).
