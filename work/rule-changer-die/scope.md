---
task: rule-changer-die
artifact: scope
version: 1
status: confirmed
branch: rule-changer-die
roadmap_item: rule-changer-die
---

# Scope: Rule-changer die

## Goal

Players can enable or disable the optional Romanian rule-changer die in match setup, roll one of the 5 official die faces before starting a round on `HandoffScreen`, see the active rule banner during play, get double time on **Timp dublu**, and award `+1` to any guessing team on **Ambele echipe**.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | Add a **"Zar reguli"** toggle (`Activat` / `Dezactivat`, default `Activat`) to `SetupScreen` and persist `config.useRuleDie` in `MatchState` via `createMatch` (`src/engine/match.js`). | Given `SetupScreen` opens, when the user leaves the default or toggles **"Zar reguli"** off and starts a match, then `match.config.useRuleDie` is `true` or `false` accordingly. |
| R2 | Implement pure die definitions and `rollRuleDie(rng)` in `src/engine/die.js` covering all 5 official faces (`standard`: `T` Standard, `statue`: Statuie, `both_teams`: Ambele echipe, `one_guesser`: Un singur ghicitor, `double_time`: Timp dublu 2×) with Romanian labels and short rule descriptions. | Given `rollRuleDie(rng)` is called with deterministic `rng` values across `[0, 1)`, then it returns each of the 5 official die faces deterministically with zero side effects (`JS-7`). |
| R3 | When `match.config.useRuleDie` is `true`, show a **"Aruncă zarul"** button on `HandoffScreen` allowing the active player to roll once (or keep `T` Standard) and displaying the rolled face's Romanian name and rule before tapping **"Începe runda"**; when `useRuleDie` is `false`, hide the die UI completely. | Given `HandoffScreen` with `useRuleDie: true`, when the player taps **"Aruncă zarul"**, then a die face label and rule are shown without leaking any Taboo card (`REACT-9`); when `useRuleDie: false`, no die button is rendered. |
| R4 | Extend `src/engine/round.js` so `startRound` stores `activeDieRule` (default `"standard"`), `getRoundDurationSeconds(match)` returns `2 × roundDurationSeconds` for `"double_time"`, `applyCardOutcome` supports `{ type: "correct", scoringTeamId }` (awarding `+1` to `scoringTeamId` with no `-1` penalty to other teams), and `advanceToNextTeam` resets `activeDieRule` to `"standard"`. | Given a round with `"double_time"`, `getRoundDurationSeconds` returns `2 × config.roundDurationSeconds`; given `"both_teams"`, calling `applyCardOutcome` with `scoringTeamId` awards `+1` to that team and `0` change to all other teams. |
| R5 | On `ActiveRoundScreen`, display a prominent Romanian active-rule banner whenever `activeDieRule !== "standard"` (Statuie, Ambele echipe, Un singur ghicitor, Timp dublu). | Given an active round with a non-standard die face, when `ActiveRoundScreen` renders, then the Romanian rule banner is visible above the card. |
| R6 | When `activeDieRule === "both_teams"`, replace the single **Corect (`+1`)** button on `ActiveRoundScreen` with one **+1** button per team (colored with each team's palette color) so tapping a team awards `+1` to that team with no point deduction to any other team; **Pas (`0`)** and **Tabu (`-1`)** remain available. | Given an active round with `"both_teams"` and `N` teams, when the user taps Team 2's button, then Team 2's score increases by `1`, no other team loses points, and the next card appears immediately. |

## Out of scope

- Audio or haptic effects when rolling the die (audio/haptics skipped by user).
- Post-round tap-to-correct review for two-team scoring (`round-summary-and-scoreboard`).
- Full in-app rulebook explaining the die (`in-app-rules-and-full-deck`).

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| Pure `DIE_FACES` array + `rollRuleDie(rng)` in `src/engine/die.js` | Zero dependencies, deterministic unit testing (`JS-7`, `TEST-2`), tiny footprint | No 3D physics animation (unnecessary for fast mobile pass-and-play) | chosen |
| 3D CSS/Canvas dice library | Visual flair | Extra dependency and slower round handoff on mobile | rejected |

## Constraints and assumptions

- React `19.3.1`, Vite `8.4.6`, plain JavaScript (ES Modules), CSS Modules + `src/styles/tokens.css`.
- Card privacy guard (`REACT-9`): rolling the die on `HandoffScreen` never mounts or reveals any Taboo card.
- All team guess buttons meet `>= 48px` touch target (`UI-2`) with `touch-action: manipulation` and `user-select: none` (`UI-8`).

## Impact

- Code areas touched: `src/engine/die.js` (new), `src/engine/match.js`, `src/engine/round.js`, `src/screens/SetupScreen.jsx`, `src/screens/HandoffScreen.jsx` & `.module.css`, `src/screens/ActiveRoundScreen.jsx` & `.module.css`, `src/App.jsx`, plus tests in `test/`.
- Blast radius: low — additive optional feature defaulting to `standard` behavior when not rolled or when disabled.
- Increment budget: fits (~210–250 changed lines of production code across 8 files, 0 new runtime dependencies).

## Split and placeholders

- No new placeholders introduced; `TD-core-round-gameplay-1` (`RoundEndPlaceholder`) remains for `round-summary-and-scoreboard`.

## Follow-ups

- None.

## Open questions

- None
