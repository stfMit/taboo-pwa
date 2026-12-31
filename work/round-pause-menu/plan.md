---
task: round-pause-menu
artifact: plan
version: 1
scope_version: 1
answers_critique_round: 0
---

# Plan: Active round pause button & menu

## Summary

Add a pure `restartCurrentRound(match)` helper in `src/engine/round.js` that reverts in-round score changes and returns to `"handoff"` for the same team, add a corner **Pauză** button and card-hiding Romanian pause menu (`role="dialog"`) to `ActiveRoundScreen` with exact `PWA-4` timestamp freeze/resume, and wire **Reia runda de la început** and **Meniu principal** in `App.jsx`.

## Context

- `src/engine/round.js`: `applyCardOutcome` records `event.outcome` and `event.scoringTeamId` on `currentRound.events`.
- `src/screens/ActiveRoundScreen.jsx`: uses `setInterval(200)` anchored to `endTime = Date.now() + ...` (`PWA-4`).
- `src/App.jsx`: manages `screen` and `activeMatch`, persisting via `saveActiveMatch`.

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `src/engine/round.js` | modify | Add pure `restartCurrentRound(match)` reverting current round events and returning to `"handoff"` (`JS-7`, `JS-8`) |
| 2 | `src/screens/ActiveRoundScreen.jsx` & `.module.css` | modify | Add corner **Pauză** button (`>= 48px`), `isPaused` state pausing the countdown (`PWA-4`), hiding the card (`REACT-9`), and rendering the Romanian pause dialog (`Continuă runda`, `Reia runda de la început`, `Meniu principal`) |
| 3 | `src/App.jsx` | modify | Pass `onRestartRound` and `onExitToHome` to `ActiveRoundScreen`, reverting & persisting `"handoff"` state via `saveActiveMatch` |
| 4 | `test/PauseMenu.test.jsx` | create | Verify `restartCurrentRound`, timer freeze/resume, card privacy while paused, restart to `HandoffScreen`, and exit to `HomeScreen` (`TEST-2`, `TEST-3`, `TEST-5`) |

## Steps

### Step 1. Add `restartCurrentRound(match)` to `src/engine/round.js`

```javascript
export function restartCurrentRound(match) {
  if (!match || match.phase !== "round") {
    return match;
  }
  const activeTeam = match.teams[match.activeTeamIndex];
  const events = match.currentRound?.events ?? [];
  const deltasByTeam = new Map();
  for (const event of events) {
    const delta = OUTCOME_DELTAS[event.outcome] ?? 0;
    if (delta === 0) continue;
    const targetId =
      event.outcome === "correct" ? event.scoringTeamId ?? activeTeam.id : activeTeam.id;
    deltasByTeam.set(targetId, (deltasByTeam.get(targetId) ?? 0) + delta);
  }
  return {
    ...match,
    phase: "handoff",
    teams: match.teams.map((t) => {
      const revert = deltasByTeam.get(t.id) ?? 0;
      return revert === 0 ? t : { ...t, score: t.score - revert };
    }),
    currentRound: null
  };
}
```

### Step 2. Add corner **Pauză** button & pause menu to `ActiveRoundScreen`

- Props: add `onRestartRound` and `onExitToHome` (`REACT-10`).
- State: `isPaused` (default `false`) and `remainingMsRef` (initialized to `totalMs`).
- Timer `useEffect([isPaused, totalMs])`:
  - If `isPaused`, return early (interval cleared, `remainingMs` frozen).
  - Otherwise compute `endTime = Date.now() + remainingMsRef.current` (`PWA-4`) and run `setInterval(..., 200)` updating both `remainingMsRef.current` and `setRemainingMs`.
- Top bar: place `<button type="button" className={styles.pauseButton} aria-label="Pauză" onClick={() => setIsPaused(true)}>⏸</button>` in the top-right corner next to the timer (`>= 48px`, `UI-2`).
- When `isPaused` is `true`:
  - Do **not** render `.cardStage` or the scoring controls (`REACT-9` card privacy).
  - Render `<div className={styles.pauseMenu} role="dialog" aria-modal="true" aria-label="Joc în pauză">` with heading **Pauză** and 3 `>= 48px` buttons:
    - **Continuă runda** (`onClick={() => setIsPaused(false)}`)
    - **Reia runda de la început** (`onClick={onRestartRound}`)
    - **Meniu principal** (`onClick={onExitToHome}`)

### Step 3. Wire `onRestartRound` and `onExitToHome` in `src/App.jsx`

- `handleRestartRound()`: `const next = restartCurrentRound(activeMatch); saveActiveMatch(next); setActiveMatch(next);`
- `handleExitFromRound()`: `const next = restartCurrentRound(activeMatch); saveActiveMatch(next); setActiveMatch(next); setScreen("home");`

### Step 4. Add `test/PauseMenu.test.jsx`

Run `npm test && npm run lint && npm run build`.

## Interfaces and data

- `restartCurrentRound(match: MatchState) -> MatchState`
- `ActiveRoundScreen({ ..., onRestartRound, onExitToHome })`
- New runtime dependencies: none.

## Tests

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | Existing 15 test files | All 44 existing tests keep passing unchanged | R6 | existing |
| T2 | `test/PauseMenu.test.jsx` | `restartCurrentRound` reverts `correct`/`taboo`/`both_teams` scores and returns to `"handoff"` for the same team | R3, R6 | new |
| T3 | `test/PauseMenu.test.jsx` | Tapping **Pauză** freezes countdown, hides card text (`REACT-9`), and **Continuă runda** resumes from exact remaining time | R1, R2, R6 | new |
| T4 | `test/PauseMenu.test.jsx` | **Reia runda de la început** restores pre-round scores and renders `HandoffScreen` for the same team; **Meniu principal** saves clean `"handoff"` state and navigates to `HomeScreen` | R4, R5, R6 | new |

Commands: `npm test`, `npm run lint`, `npm run build`.

## Placeholders and tech debt

None introduced.

## Size

- Production code: about 115 changed lines in 4 files; new runtime dependencies: none.
- Increment budget: fits (limit: 300 lines, 10 files, 1 runtime dependency).

## Risks

- Resuming timer after pause must not reset to `totalMs`: mitigated by storing `remainingMsRef.current` and computing `endTime = Date.now() + remainingMsRef.current` on resume (`PWA-4`).
