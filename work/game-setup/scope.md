---
task: game-setup
artifact: scope
version: 1
status: confirmed
branch: game-setup
roadmap_item: game-setup
---

# Scope: Game setup & match initialization

## Goal

Players can configure a new Romanian Taboo match (2–4 teams with custom names and unique colors, round duration defaulting to 60s, and game end condition) and start it, initializing and persisting a valid match state ready for the first team's turn.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | Replace `SetupPlaceholder` (`TD-app-foundation-1`) with a Romanian `SetupScreen` reachable from Home (**"Joc nou"**) and with an **"Înapoi"** button returning to Home. | Given the user is on Home, when they tap **"Joc nou"**, then `SetupScreen` renders in Romanian, and tapping **"Înapoi"** returns to Home. |
| R2 | Manage 2 to 4 teams with editable names (defaulting to `Echipa 1`, `Echipa 2`, …) and unique team colors from the 4 palette colors (`rosu`, `albastru`, `verde`, `galben`). | Given `SetupScreen` opens with 2 teams, when the user adds teams up to 4 or removes down to 2, then each team has a unique color and the add/remove controls enforce the 2–4 bounds. |
| R3 | Configure round duration via mobile-friendly preset chips (`30s`, `60s`, `90s`, `120s`), initialized from `loadSettings().defaultRoundSeconds` (default `60s`). | Given default settings, when `SetupScreen` loads, then `60s` is selected and tapping another preset updates the chosen round duration. |
| R4 | Configure the game end condition with 3 modes and preset values: **Runde / echipă** (`3`, `5` default, `7`), **Scor țintă** (`15`, `25` default, `40`), or **Timp total** (`15 min`, `30 min` default, `45 min`). | Given `SetupScreen`, when the user switches end-condition mode and selects a preset value, then the chosen mode and target value are reflected in the match configuration. |
| R5 | Validate team names (trimmed, non-empty, unique case-insensitively in `ro-RO`) before starting; show a clear Romanian validation message if invalid. | Given a team name is blank or duplicates another team's name, when the user taps **"Începe jocul"**, then match creation is blocked and a Romanian error message is shown. |
| R6 | Implement a pure match-initialization engine (`src/engine/match.js`) that validates config, shuffles the unified card deck using `shuffleDeck`, and returns an initial `MatchState` (`phase: "handoff"`, `teams` with `score: 0`, `activeTeamIndex: 0`, `roundNumber: 1`, `config`, `deckOrder`, `usedCardIds: []`, `currentRound: null`, `matchElapsedMs: 0`). | Given a valid setup config and card deck, when `createMatch` is called, then it returns a deterministic initial `MatchState` with zero React or browser-API imports. |
| R7 | On valid **"Începe jocul"**, initialize the match, persist it with `saveActiveMatch`, persist `defaultRoundSeconds` with `saveSettings`, and navigate to a minimal Romanian handoff placeholder (`TD-game-setup-1`) showing the first team up, roster, config summary, and a button to return to Home. | Given valid setup inputs, when the user taps **"Începe jocul"**, then `taboo.v1.activeMatch` and `taboo.v1.settings` are saved and the handoff placeholder displays the initialized match summary. |

## Out of scope

- Active round gameplay, countdown timer, card display, scoring, and pass-the-phone card hiding (`core-round-gameplay`).
- Audio buzzer, haptic feedback, and sound/vibration settings UI (`buzzer-audio-and-haptics`).
- Rule-changer die (`rule-changer-die`) and resuming an existing match from Home (`round-summary-and-scoreboard`).
- Custom free-text numeric inputs for round duration or end-condition targets.

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| React 19 native controlled state (`useState`) | Zero extra runtime dependencies; fits small form (2–4 teams + preset chips) cleanly | Manual validation wiring (trivial here) | chosen |
| React Hook Form (`v7.x`) | Minimal re-renders on large forms; built-in validation | Adds runtime dependency for a small 4-team preset form | rejected |
| Formik (`v2.x`) | Familiar controlled-form API | Effectively unmaintained; heavier bundle | rejected |

Sources:

- https://react.dev/reference/react/useState
- https://react-hook-form.com/
- https://formik.org/

## Constraints and assumptions

- React `19.3.1`, Vite `8.4.6`, plain JavaScript (ES Modules), CSS Modules + `src/styles/tokens.css`.
- Unified Romanian card deck (`src/data/cards.ro.json`) has no `deckColor` (Architecture D9); the 4 palette colors identify teams in UI and scoreboard.
- All player-facing copy uses Romanian with proper diacritics (`ă, â, î, ș, ț`); code and docs are in English.
- All interactive controls meet the `48px` minimum touch target and WCAG AA contrast tokens.

## Impact

- Code areas touched: `src/engine/match.js` (new), `src/screens/SetupScreen.jsx` & `SetupScreen.module.css` (new), `src/App.jsx` & `App.module.css` (update), plus unit/UI tests in `test/`.
- Blast radius: low — replaces `SetupPlaceholder` (`TD-app-foundation-1`) and adds pure match initialization without altering existing deck or storage contracts.
- Increment budget: fits (~220–280 lines of production code across ~5 files, zero new runtime dependencies).

## Split and placeholders

- Removes `TD-app-foundation-1` (`SetupPlaceholder`).
- Introduces `TD-game-setup-1`: minimal Romanian `HandoffPlaceholder` in `src/App.jsx` displaying the initialized match summary until `core-round-gameplay` replaces it with the real Handoff and Active Round screens.

## Follow-ups

- `core-round-gameplay`: replace `HandoffPlaceholder` (`TD-game-setup-1`) with the real pass-the-phone handoff and active round screens.

## Open questions

- None
