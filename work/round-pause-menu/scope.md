---
task: round-pause-menu
artifact: scope
version: 1
status: confirmed
branch: round-pause-menu
roadmap_item: new
---

# Scope: Active round pause button & menu

## Goal

Add a corner **Pauză** button on `ActiveRoundScreen` that freezes the countdown timer, hides the active Taboo card, and opens a Romanian pause menu with **Continuă runda**, **Reia runda de la început** (reverting the current round's points and returning to `HandoffScreen` for the same team), and **Meniu principal** (returning to Home).

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | Add a corner **Pauză** button (`>= 48px`, `aria-label="Pauză"`) in `ActiveRoundScreen`'s top bar that pauses the countdown timer (storing remaining milliseconds per `PWA-4`) and hides the Taboo card from the DOM (`REACT-9`) behind a Romanian pause menu (`role="dialog"`). | Given an active round, when the player taps **Pauză**, then the timer stops decrementing, the Taboo card text is hidden from the DOM, and the pause menu renders with all 3 options. |
| R2 | Tapping **Continuă runda** closes the pause menu, resumes the countdown from the exact paused `remainingMs` (`endTime = Date.now() + remainingMs`, `PWA-4`), and restores the same Taboo card. | Given a paused round with `remainingMs` left, when the player taps **Continuă runda**, then the same card reappears and the timer resumes from `remainingMs`. |
| R3 | Implement pure `restartCurrentRound(match)` in `src/engine/round.js` that reverts all score changes from `match.currentRound.events` (respecting `scoringTeamId` for `both_teams`), clears `currentRound: null`, and transitions `phase` to `"handoff"` for the same `activeTeamIndex` and `roundNumber` (keeping `activeDieRule`). | Given a round where points were scored, when `restartCurrentRound(match)` is called, then team scores revert to their pre-round values and `phase` becomes `"handoff"` for the same team. |
| R4 | Tapping **Reia runda de la început** calls `restartCurrentRound`, persists the updated match via `saveActiveMatch`, and returns to `HandoffScreen` for the same team. | Given a paused round with scored points, when the player taps **Reia runda de la început**, then `HandoffScreen` renders for the same team with pre-round scores restored. |
| R5 | Tapping **Meniu principal** reverts any in-progress round via `restartCurrentRound`, saves the clean `"handoff"` state via `saveActiveMatch` (so **"Continuă jocul"** on Home resumes cleanly), and navigates to `HomeScreen`. | Given a paused round, when the player taps **Meniu principal**, then `HomeScreen` renders and `loadActiveMatch()` holds the clean `"handoff"` state for the current team. |
| R6 | Keep all 44 existing tests passing and add unit/UI tests covering `restartCurrentRound`, timer freeze/resume, card privacy while paused, restart to `HandoffScreen`, and exit to `HomeScreen`. | Given `npm test` runs, then all existing tests and new pause-menu tests pass. |

## Out of scope

- Extra confirmation modal inside the pause menu (tapping **Pauză** already serves as the intentional step before choosing restart or exit).

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| Pause state in `ActiveRoundScreen` + pure `restartCurrentRound` in `src/engine/round.js` | Exact `PWA-4` timestamp resume, zero extra phase complexity, clean undo of in-round scores | None | chosen |
| Separate `"paused"` phase in `MatchState` | Centralized | Persisting a mid-round paused timestamp complicates resume across reloads | rejected |

## Constraints and assumptions

- `PWA-4`: when paused, store `remainingMs` and recompute `endTime = Date.now() + remainingMs` on resume.
- `REACT-9`: while paused, do not render the Taboo card text in the DOM so nobody can read it while the timer is stopped.
- All pause menu buttons meet `>= 48px` touch target (`UI-2`) with Romanian copy and proper diacritics (`UI-3`).

## Impact

- Code areas touched: `src/engine/round.js`, `src/screens/ActiveRoundScreen.jsx` & `.module.css`, `src/App.jsx`, `test/PauseMenu.test.jsx` (new).
- Blast radius: low — additive pause UI in `ActiveRoundScreen` and pure `restartCurrentRound` helper.
- Increment budget: fits (~115 changed lines across 4 production files, 0 new runtime dependencies).

## Split and placeholders

- None.

## Follow-ups

- None.

## Open questions

- None
