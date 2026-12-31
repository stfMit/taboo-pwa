---
task: core-round-gameplay
artifact: scope
version: 1
status: confirmed
branch: core-round-gameplay
roadmap_item: core-round-gameplay
---

# Scope: Core round gameplay

## Goal

Players can pass the phone between teams using a card-hiding handoff screen, play timed Romanian Taboo rounds with live **Corect** (`+1`), **Pas** (`0`), and **Tabu** (`-1`) controls and non-repeating card draws, and rotate to the next team when the countdown reaches zero.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | Replace `HandoffPlaceholder` (`TD-game-setup-1`) with a Romanian `HandoffScreen` announcing the active team (name + color badge), round number, pass-the-phone / supervisor reminder, and **"Începe runda"** CTA, without rendering any Taboo card text in the DOM (`REACT-9`). | Given a match is in `"handoff"` phase, when `HandoffScreen` renders, then the active team and **"Începe runda"** button are visible and zero card target/taboo words exist in the DOM. |
| R2 | Implement pure round/turn transitions in `src/engine/round.js`: `startRound` (draws first card via `drawNextCard`, sets `phase: "round"`), `applyCardOutcome` (`"correct"` `+1`, `"pass"` `0`, `"taboo"` `-1`, records `RoundEvent`, draws next card), `finishRound` (transitions to `"summary"`), and `advanceToNextTeam` (rotates `activeTeamIndex`, increments `roundNumber` after a full cycle, sets `phase: "handoff"`). | Given an initialized `MatchState`, when `startRound`, `applyCardOutcome` (`correct`/`pass`/`taboo`), `finishRound`, and `advanceToNextTeam` are called, then scores, `usedCardIds`, `currentRound.events`, and team rotation update immutably and deterministically. |
| R3 | Render `ActiveRoundScreen` in `"round"` phase with a top bar (active team badge, `MM:SS` countdown, linear progress bar switching to warning style at `<= 10s`), center Taboo card (target word + 5 taboo words), and bottom action bar (**Corect** `+1`, **Pas** `0`, **Tabu** `-1`) meeting `56px` touch targets and `UI-8` tap guards. | Given `"round"` phase, when `ActiveRoundScreen` renders, then the current card's target word, 5 taboo words, `MM:SS` timer, and all 3 scoring buttons are visible and accessible. |
| R4 | Drive the countdown timer using drift-corrected `setInterval` + `Date.now()` anchored to a target end timestamp, automatically ending the round when remaining time reaches `0` and ignoring further card taps after expiry. | Given an active round with `N` seconds remaining, when time advances to `0`, then the round transitions immediately to `"summary"` and no further card outcomes are applied. |
| R5 | Tapping **Corect** (`+1`), **Pas** (`0`), or **Tabu** (`-1`) immediately updates the round score/events and advances to the next non-repeating card from the deck (recycling safely when exhausted). | Given an active round, when the player taps **Corect**, **Pas**, or **Tabu**, then the active team's score changes by `+1`, `0`, or `-1` respectively and a new card is displayed immediately. |
| R6 | On timer expiry, render a minimal Romanian round-end placeholder (`TD-core-round-gameplay-1`) showing `Corect` / `Pas` / `Tabu` counts, net round points, and a **"Următoarea echipă"** button that rotates to the next team's `HandoffScreen` and persists updated match state via `saveActiveMatch`. | Given a finished round, when the user taps **"Următoarea echipă"**, then `activeTeamIndex` advances to the next team, `taboo.v1.activeMatch` is saved, and `HandoffScreen` renders for that team. |

## Out of scope

- Pause/resume during an active round (explicitly excluded by user).
- Synthesized buzzer/timer audio, haptic vibration, and visual flash (`buzzer-audio-and-haptics`).
- Rule-changer die (`rule-changer-die`).
- Post-round tap-to-correct card review, live full scoreboard, match-end detection / winner screen, and resuming an active match from Home (`round-summary-and-scoreboard`).

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| `setInterval` (200ms) + `Date.now()` target timestamp | Zero drift, simple React cleanup (`REACT-4`), easy to test with `vi.useFakeTimers()` (`TEST-5`) | Throttled in background tabs (acceptable for foreground pass-and-play) | chosen |
| `requestAnimationFrame` + `performance.now()` | 60fps progress bar | Pauses completely when tab is hidden; noisier in `jsdom` tests | rejected |
| Web Worker timer | Runs in background tabs | Extra build/worker complexity unnecessary for single-phone foreground play | rejected |

Sources:

- https://developer.mozilla.org/en-US/docs/Web/API/Window/setInterval
- https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame
- https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API

## Constraints and assumptions

- React `19.3.1`, Vite `8.4.6`, plain JavaScript (ES Modules), CSS Modules + `src/styles/tokens.css`.
- Reuses `drawNextCard` (`src/engine/deck.js`), `TEAM_COLOR_LABELS` (`src/engine/match.js`), and `saveActiveMatch` (`src/storage/storage.js`).
- Card privacy guard (`REACT-9`): card text must never mount in the DOM during `"handoff"`.
- Primary round controls (**Corect**, **Pas**, **Tabu**) must be `>= 56px` tall (`UI-2`) with `touch-action: manipulation` and `user-select: none` (`UI-8`).

## Impact

- Code areas touched: `src/engine/round.js` (new), `src/screens/HandoffScreen.jsx` & `.module.css` (new), `src/screens/ActiveRoundScreen.jsx` & `.module.css` (new), `src/App.jsx` & `.module.css` (modify), plus tests in `test/`.
- Blast radius: medium — replaces `HandoffPlaceholder` (`TD-game-setup-1`) and adds the core gameplay loop without changing setup or storage contracts.
- Increment budget: fits (~260–295 lines of production code across 7 files, 0 new runtime dependencies).

## Split and placeholders

- Removes `TD-game-setup-1` (`HandoffPlaceholder`).
- Introduces `TD-core-round-gameplay-1`: minimal Romanian `RoundEndPlaceholder` in `src/App.jsx` displaying round counts/net points and **"Următoarea echipă"** until `round-summary-and-scoreboard` replaces it with tap-to-correct review, live scoreboard, and match-end detection.

## Follow-ups

- `round-summary-and-scoreboard`: replace `RoundEndPlaceholder` (`TD-core-round-gameplay-1`) with post-round card correction, live scoreboard, and match-end winner screen.

## Open questions

- None
