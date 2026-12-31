---
task: core-round-gameplay
artifact: dev-log
plan_version: 1
round: 1
status: done
---

# Development log: core-round-gameplay

## Increment 1: 1. Create pure round engine

- Commit: `12b53f2` feat(engine): add pure round transitions and timer formatting
- Changes:
  - `src/engine/round.js`: added `OUTCOME_DELTAS`, `formatTimer`, `summarizeRoundEvents`, `startRound`, `applyCardOutcome`, `finishRound`, and `advanceToNextTeam`.
  - `test/round.test.js`: added unit tests T2 and T3.
- Decisions: kept `formatTimer` ceiling-rounded (`Math.ceil(Math.max(0, remainingMs) / 1000)`) so `00:00` only displays once time truly hits zero.
- Tests: T2 (round lifecycle, `+1/0/-1` scoring, cycle wrap), T3 (phase guard no-op, `MM:SS` boundary formatting).
- Review focus: immutability of `teams` and `currentRound.events`, and non-repeating draw via `drawNextCard`.
- Deviation from the plan: none.

## Increment 2: 2. Create `HandoffScreen`

- Commit: `d54d9de` feat(ui): add card-hiding HandoffScreen
- Changes:
  - `src/screens/HandoffScreen.jsx`: implemented Romanian pass-the-phone handoff screen with active team badge, round number, duration summary, supervisor reminder, **"Începe runda"**, and **"Înapoi la început"**.
  - `src/screens/HandoffScreen.module.css`: added mobile-first styles using `tokens.css`.
- Decisions: preserved `Urmează: <team>`, `Durata rundei: <n>s`, and `"Înapoi la început"` so `SetupScreen.test.jsx` T7 passes unchanged (`TEST-7`).
- Tests: covered by T1 (existing) and T4 in Increment 5.
- Review focus: zero card data imported or rendered (`REACT-9`).
- Deviation from the plan: none.

## Increment 3: 3. Create `ActiveRoundScreen`

- Commit: `a18e94f` feat(ui): add ActiveRoundScreen with countdown timer and controls
- Changes:
  - `src/screens/ActiveRoundScreen.jsx`: implemented drift-corrected `setInterval(200)` + `Date.now()` timer, `MM:SS` display, linear progress bar with `<= 10s` warning class, Taboo card (target word + 5 taboo words), and **Tabu (`-1`)**, **Pas (`0`)**, **Corect (`+1`)** controls.
  - `src/screens/ActiveRoundScreen.module.css`: added glanceable card hierarchy and `>= 56px` bottom controls with `touch-action: manipulation` and `user-select: none`.
- Decisions: followed critique suggestion by storing `onTimeUp` in `onTimeUpRef` so the countdown `useEffect` does not reset its interval when `App` re-renders on card taps.
- Tests: covered by T4–T6 in Increment 5.
- Review focus: `finishedRef` single-fire guard on timer expiry and `clearInterval` cleanup (`REACT-4`).
- Deviation from the plan: none.

## Increment 4: 4. Wire `App.jsx` and `RoundEndPlaceholder`

- Commit: `c069b32` feat(app): wire HandoffScreen, ActiveRoundScreen and round-end placeholder
- Changes:
  - `src/App.jsx`: replaced `HandoffPlaceholder` (`TD-game-setup-1`) with `HandoffScreen`, wired `ActiveRoundScreen` for `"round"`, and added `RoundEndPlaceholder` (`TD-core-round-gameplay-1`) for `"summary"` with **"Următoarea echipă"** persisting `activeMatch`.
- Decisions: reused existing `.placeholder`, `.summaryList`, and `.backButton` styles in `src/App.module.css` without needing CSS changes.
- Tests: existing `test/App.test.jsx` and `test/SetupScreen.test.jsx` pass unchanged; full round flow tested in Increment 5.
- Review focus: phase transitions (`handoff` → `round` → `summary` → `handoff`) and `saveActiveMatch` on team rotation.
- Deviation from the plan: none.

## Increment 5: 5. Write `RoundGameplay` UI tests

- Commit: `b669d0d` test(ui): add core round gameplay flow tests
- Changes:
  - `test/RoundGameplay.test.jsx`: added T4 (card privacy on `HandoffScreen` + reveal on start) and T5/T6 (`Corect`/`Pas`/`Tabu` card advance, fake-timer expiry, round-end counts, next-team rotation, and `localStorage` persistence).
- Decisions: used `fireEvent.click` inside the `vi.useFakeTimers()` test (T5/T6) to avoid `userEvent` fake-timer deadlock while keeping `userEvent.setup()` in T4.
- Tests: T4, T5, T6.
- Review focus: `vi.useRealTimers()` cleanup in `afterEach` and `localStorage.clear()` in `beforeEach` (`TEST-5`).
- Deviation from the plan: none.

## Commands

| Command | Result |
| --- | --- |
| test: `npm test` | 26 passed, 0 failed (8 test files) |
| lint: `npm run lint` | no problems (0 errors, 0 warnings) |
| build: `npm run build` | succeeded (`dist/` built in 646ms) |

## Notes for testing

- Run `npm run build && npm run preview` and test on mobile portrait (`390x844`): start a match, verify `HandoffScreen` hides all cards, tap **Începe runda**, verify `MM:SS` countdown and progress bar, tap **Corect**, **Pas**, and **Tabu** to verify immediate card changes, let the timer expire to see the Romanian round-end summary, and tap **Următoarea echipă** to rotate to Team 2.
