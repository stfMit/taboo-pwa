---
task: core-round-gameplay
artifact: plan
version: 1
scope_version: 1
answers_critique_round: 0
---

# Plan: Core round gameplay

## Summary

Replace `HandoffPlaceholder` (`TD-game-setup-1`) with `HandoffScreen` (card-hiding pass-the-phone screen), add a pure round-transition engine (`src/engine/round.js`), build `ActiveRoundScreen` with a drift-corrected `MM:SS` countdown timer and **Corect** (`+1`), **Pas** (`0`), **Tabu** (`-1`) controls, and add a minimal `RoundEndPlaceholder` (`TD-core-round-gameplay-1`) that rotates to the next team and persists `activeMatch`.

## Context

- `src/engine/deck.js`: exports `drawNextCard(deck, usedIds, { lastCardId, rng })` returning `{ card, usedIds, recycled }`.
- `src/engine/match.js`: exports `TEAM_COLOR_LABELS` and creates `MatchState` with `phase: "handoff"`, `teams`, `activeTeamIndex`, `roundNumber`, `config`, `usedCardIds`, `currentRound`.
- `src/storage/storage.js`: exports `saveActiveMatch`.
- `test/SetupScreen.test.jsx` (T7): expects heading `Urmează: <team>`, `Durata rundei: <n>s`, and `"Înapoi la început"` button on the handoff screen (`TEST-7`).

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `src/engine/round.js` | create | Pure round/turn transitions, `formatTimer`, and `summarizeRoundEvents` (`JS-7`, `JS-8`) |
| 2 | `src/screens/HandoffScreen.jsx` | create | Card-hiding handoff screen (`REACT-9`) with active team badge and **"Începe runda"** |
| 3 | `src/screens/HandoffScreen.module.css` | create | Mobile-first styles using `tokens.css` (`UI-1`, `UI-2`, `UI-7`) |
| 4 | `src/screens/ActiveRoundScreen.jsx` | create | Timed round screen with `MM:SS` + progress bar, Taboo card, and `56px+` controls (`UI-2`, `UI-4`, `UI-8`) |
| 5 | `src/screens/ActiveRoundScreen.module.css` | create | Glanceable card hierarchy and bottom thumb-zone action bar (`UI-4`, `UI-7`, `UI-8`) |
| 6 | `src/App.jsx` | modify | Wire `HandoffScreen`, `ActiveRoundScreen`, and `RoundEndPlaceholder` (`TD-core-round-gameplay-1`) |
| 7 | `test/round.test.js` | create | Pure unit tests for `src/engine/round.js` (`TEST-2`) |
| 8 | `test/RoundGameplay.test.jsx` | create | RTL UI tests for handoff privacy, scoring, timer expiry, and team rotation (`TEST-3`, `TEST-5`) |

## Steps

### Step 1. Create pure round engine (`src/engine/round.js`)

Export:
- `OUTCOME_DELTAS = Object.freeze({ correct: 1, pass: 0, taboo: -1 })`
- `formatTimer(remainingMs)`: returns `MM:SS` using `Math.ceil(Math.max(0, remainingMs) / 1000)`.
- `summarizeRoundEvents(events)`: returns `{ correct, pass, taboo, netPoints }`.
- `startRound(match, cards, { rng = Math.random } = {})`: draws the first card via `drawNextCard(cards, match.usedCardIds, { rng })`, sets `phase: "round"`, updates `usedCardIds`, and sets `currentRound: { card, events: [], lastCardId: card.id }`.
- `applyCardOutcome(match, outcome, cards, { rng = Math.random } = {})`: no-op if `match.phase !== "round"` or `!match.currentRound?.card`; applies `OUTCOME_DELTAS[outcome]` to `teams[activeTeamIndex].score`, appends `{ id, cardId, word, outcome }` to `currentRound.events`, draws the next card via `drawNextCard(cards, match.usedCardIds, { lastCardId: card.id, rng })`, and returns the updated `MatchState` immutably (`JS-8`).
- `finishRound(match)`: transitions `phase` from `"round"` to `"summary"` and clears `currentRound.card` (`null`) so no card leaks after expiry.
- `advanceToNextTeam(match)`: increments `activeTeamIndex = (activeTeamIndex + 1) % teams.length`, increments `roundNumber` when wrapping back to `0`, clears `currentRound: null`, and sets `phase: "handoff"`.

```javascript
export function applyCardOutcome(match, outcome, cards, { rng = Math.random } = {}) {
  if (match.phase !== "round" || !match.currentRound?.card) {
    return match;
  }
  const delta = OUTCOME_DELTAS[outcome];
  if (delta === undefined) {
    throw new Error(`Unknown card outcome: ${outcome}`);
  }
  const activeTeam = match.teams[match.activeTeamIndex];
  const currentCard = match.currentRound.card;
  const draw = drawNextCard(cards, match.usedCardIds, {
    lastCardId: currentCard.id,
    rng
  });
  const event = {
    id: `${match.roundNumber}-${match.activeTeamIndex}-${match.currentRound.events.length + 1}`,
    cardId: currentCard.id,
    word: currentCard.word,
    outcome
  };
  return {
    ...match,
    teams: match.teams.map((t) => (t.id === activeTeam.id ? { ...t, score: t.score + delta } : t)),
    usedCardIds: draw.usedIds,
    currentRound: { card: draw.card, events: [...match.currentRound.events, event], lastCardId: draw.card.id }
  };
}
```

### Step 2. Create `HandoffScreen` (`src/screens/HandoffScreen.jsx` & `.module.css`)

- Props: `{ match, onStartRound, onBackHome }` (`REACT-10`).
- Renders active team badge (styled with team color token), `<h1>Urmează: {activeTeam.name}</h1>`, round label (`Runda {match.roundNumber}`), `Durata rundei: {match.config.roundDurationSeconds}s`, pass-the-phone / supervisor reminder in Romanian (`UI-3`), primary **"Începe runda"** button (`>= 56px`), and secondary **"Înapoi la început"** button (`>= 48px`).
- Never imports or renders any card word (`REACT-9`).

### Step 3. Create `ActiveRoundScreen` (`src/screens/ActiveRoundScreen.jsx` & `.module.css`)

- Props: `{ team, card, durationSeconds, onOutcome, onTimeUp }` (`REACT-10`).
- Timer (`REACT-4`): on mount, record `endTimeRef.current = Date.now() + durationSeconds * 1000` and track `remainingMs` in state. Run `setInterval(..., 200)` computing `Math.max(0, endTimeRef.current - Date.now())`; when `remaining <= 0`, clear interval and call `onTimeUp()` once (guarded by a `finishedRef`). Return cleanup `() => clearInterval(id)`.
- Top bar (`UI-4`): active team name/color badge, `MM:SS` countdown (`aria-live="off"`, warning style when `remainingMs <= 10_000`), and linear `<div role="progressbar">` showing remaining percentage.
- Center: high-contrast Taboo card with `<h1>{card.word}</h1>` and `<ul aria-label="Cuvinte tabu">` listing the 5 `card.tabooWords` (`REACT-7`).
- Bottom bar (`UI-2`, `UI-8`): three distinct `>= 56px` buttons with `touch-action: manipulation` and `user-select: none` — **Tabu (`-1`)**, **Pas (`0`)**, and **Corect (`+1`)**.

### Step 4. Wire `App.jsx` and `RoundEndPlaceholder` (`src/App.jsx`)

- Remove `HandoffPlaceholder` (`TD-game-setup-1`).
- Derive screen from `screen` (`"home" | "setup" | "match"`) and `activeMatch.phase` (`"handoff" | "round" | "summary"`).
- Handlers:
  - `handleStartRound`: `setActiveMatch((m) => startRound(m, cards))`.
  - `handleOutcome(outcome)`: `setActiveMatch((m) => applyCardOutcome(m, outcome, cards))`.
  - `handleTimeUp`: `setActiveMatch((m) => finishRound(m))`.
  - `handleNextTeam`: compute `next = advanceToNextTeam(activeMatch)`, call `saveActiveMatch(next)`, `setActiveMatch(next)`.
- Render `RoundEndPlaceholder` (`// TODO(TD-core-round-gameplay-1): replace with RoundSummaryScreen in round-summary-and-scoreboard`) in `"summary"` phase showing `Timpul a expirat!`, `Corect` / `Pas` / `Tabu` counts, net points, and **"Următoarea echipă"** button.

### Step 5. Write tests (`test/round.test.js`, `test/RoundGameplay.test.jsx`)

Follow `TEST-2`, `TEST-3`, `TEST-4`, `TEST-5`: deterministic `rng`, `vi.useFakeTimers()` for countdown expiry, `localStorage.clear()` in `beforeEach`, and accessible queries.

## Interfaces and data

- `src/engine/round.js`: `startRound`, `applyCardOutcome`, `finishRound`, `advanceToNextTeam`, `formatTimer`, `summarizeRoundEvents`.
- `HandoffScreen({ match, onStartRound, onBackHome })`
- `ActiveRoundScreen({ team, card, durationSeconds, onOutcome, onTimeUp })`
- `MatchState.currentRound`: `{ card: Card | null, events: RoundEvent[], lastCardId: string } | null`.
- New runtime dependencies: none.

## Tests

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | `test/App.test.jsx`, `test/SetupScreen.test.jsx` | Existing Home and Setup flows keep passing with `HandoffScreen` | R1 | existing |
| T2 | `test/round.test.js` | `startRound`, `applyCardOutcome` (`+1`/`0`/`-1`), `finishRound`, `advanceToNextTeam` (including cycle wrap) | R2 | new |
| T3 | `test/round.test.js` | `applyCardOutcome` is a no-op outside `"round"` phase; `formatTimer` formats `MM:SS` boundaries | R2, R4 | new |
| T4 | `test/RoundGameplay.test.jsx` | `HandoffScreen` hides all card text (`REACT-9`) and transitions to `ActiveRoundScreen` on **"Începe runda"** | R1, R3 | new |
| T5 | `test/RoundGameplay.test.jsx` | Tapping **Corect**, **Pas**, and **Tabu** updates card immediately and reflects counts/net points on expiry | R3, R5 | new |
| T6 | `test/RoundGameplay.test.jsx` | Fake timer hitting `0` ends the round automatically, renders `RoundEndPlaceholder`, and **"Următoarea echipă"** rotates team + saves `activeMatch` | R4, R6 | new |

Commands: `npm test`, `npm run lint`, `npm run build` (all must exit 0 with zero warnings/errors).

## Placeholders and tech debt

| Placeholder | Why | Removed by |
| --- | --- | --- |
| `RoundEndPlaceholder` (`TD-core-round-gameplay-1`) in `src/App.jsx` | Post-round tap-to-correct review, live scoreboard, and match-end winner screen are in `round-summary-and-scoreboard` | `round-summary-and-scoreboard` |

## Size

- Production code: about 285 changed lines in 6 files; new runtime dependencies: none.
- Increment budget: fits (limit: 300 lines, 10 files, 1 runtime dependency).

## Risks

- `vi.useFakeTimers()` with `userEvent.setup()`: mitigated by passing `{ advanceTimers: vi.advanceTimersByTime }` to `userEvent.setup` in timer tests (`TEST-5`).
- Double-firing `onTimeUp` on rapid interval ticks: mitigated by a `finishedRef` guard in `ActiveRoundScreen` and phase guard in `finishRound`.
