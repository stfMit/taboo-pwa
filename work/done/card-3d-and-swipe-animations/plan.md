---
task: card-3d-and-swipe-animations
artifact: plan
version: 1
scope_version: 1
answers_critique_round: 0
---

# Plan: 3D playing-card styling & directional swipe animations

## Summary

Upgrade the Taboo card on `ActiveRoundScreen` to a 3D playing-card presentation sitting on a 2-layer physical deck stack, and add ~220ms GPU-composited directional swipe-away animations (**Tabu** → left, **Pas** → up, **Corect** / per-team `+1` → right) while the next card rises from the deck without blocking rapid taps.

## Context

- `src/screens/ActiveRoundScreen.jsx` & `.module.css`: renders the active Taboo card and outcome controls.
- `src/styles/tokens.css`: defines palette and 4 team color tokens.
- Existing `test/RoundGameplay.test.jsx` & `test/RuleDie.test.jsx` query `getByRole("heading", { level: 1 })` and `getByRole("list", { name: "Cuvinte tabu" })` on `ActiveRoundScreen` (`TEST-7`): marking the outgoing card overlay `aria-hidden="true"` keeps all existing queries unambiguous.

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `src/screens/ActiveRoundScreen.jsx` | modify | Track `outgoing` card snapshot (`{ key, card, direction }`), render 3D deck layers + entering card (`key={card.id}`) + `aria-hidden` outgoing swipe overlay |
| 2 | `src/screens/ActiveRoundScreen.module.css` | modify | 3D playing-card frame, team-colored header band, corner `T` indices, 2-card deck stack, `swipeLeft`/`swipeRight`/`swipeUp`/`cardEnter` keyframes, and `prefers-reduced-motion` |
| 3 | `test/CardAnimations.test.jsx` | create | Verify outgoing swipe directions (`left`/`up`/`right`), non-blocking rapid taps, and `prefers-reduced-motion` rule (`TEST-3`) |

## Steps

### Step 1. Update `src/screens/ActiveRoundScreen.jsx`

- Add `OUTCOME_DIRECTION = { taboo: "left", pass: "up", correct: "right" }` and `EXIT_DURATION_MS = 230`.
- Hold `outgoing` state (`null` or `{ key, card, direction }`) plus `exitTimerRef` and `animKeyRef`.
- Clean up `exitTimerRef.current` in a `useEffect` unmount cleanup (`REACT-4`).
- Wrap `onOutcome` in `handleOutcome(outcome, scoringTeamId)`:
  1. Clear any existing `exitTimerRef.current` (so rapid taps never block or leak timers).
  2. Snapshot current `card` into `setOutgoing({ key: ++animKeyRef.current, card, direction: OUTCOME_DIRECTION[outcome] })`.
  3. Schedule `exitTimerRef.current = setTimeout(() => setOutgoing(null), EXIT_DURATION_MS)`.
  4. Immediately call `onOutcome(outcome, scoringTeamId)`.
- Render `.cardStage` containing:
  - Two decorative `.deckLayerBack` / `.deckLayerMid` `aria-hidden="true"` divs peeking beneath the card for 3D stack depth.
  - Active `<article key={card.id} className={...}>` with team-colored `.cardHeader` (`T` corner emblem + `<h1>{card.word}</h1>`), inner playing-card frame, `.tabooList`, and bottom-right inverted `T` corner emblem.
  - When `outgoing` is non-null, render `<div key={outgoing.key} className={...} data-swipe-direction={outgoing.direction} aria-hidden="true">` with `pointer-events: none` animating off-screen in `outgoing.direction`.

```javascript
function handleOutcome(outcome, scoringTeamId = null) {
  if (exitTimerRef.current) {
    clearTimeout(exitTimerRef.current);
  }
  animKeyRef.current += 1;
  setOutgoing({
    key: animKeyRef.current,
    card,
    direction: OUTCOME_DIRECTION[outcome] ?? "right"
  });
  exitTimerRef.current = setTimeout(() => {
    setOutgoing(null);
    exitTimerRef.current = null;
  }, EXIT_DURATION_MS);
  onOutcome(outcome, scoringTeamId);
}
```

### Step 2. Style 3D playing card & swipe keyframes (`src/screens/ActiveRoundScreen.module.css`)

- `.cardStage`: `position: relative; perspective: 1000px; overflow: visible; flex: 1; display: flex; align-items: center; justify-content: center;`.
- `.deckLayerBack` / `.deckLayerMid`: stacked card silhouettes offset by `translateY(14px) scale(0.92)` and `translateY(7px) scale(0.96)` with deep layered `box-shadow`.
- `.tabooCard`: playing-card border-radius (`var(--radius-lg)`), crisp highlight border, 3D elevation shadow (`0 18px 36px rgba(0,0,0,0.45), 0 4px 10px rgba(0,0,0,0.3)`), team-colored `.cardHeader`, and `cardEnter` keyframe (`220ms cubic-bezier(0.22, 1, 0.36, 1)`).
- `.outgoingCard`: `position: absolute; inset: 0; pointer-events: none; z-index: 3;` with `@keyframes swipeLeft` (`translate3d(-125%, 12px, 0) rotate(-14deg)`), `@keyframes swipeRight` (`translate3d(125%, 12px, 0) rotate(14deg)`), and `@keyframes swipeUp` (`translate3d(0, -120%, 0) scale(0.94)`), plus subtle direction border tints (`--color-deck-rosu`, `--color-deck-verde`, `--color-accent-secondary`).
- `@media (prefers-reduced-motion: reduce)`: disable `animation` on `.tabooCard` and `.outgoingCard`.

### Step 3. Add `test/CardAnimations.test.jsx`

Test outgoing `data-swipe-direction` for **Tabu** (`left`), **Pas** (`up`), and **Corect** (`right`), rapid consecutive taps advancing immediately without blocking, and `@media (prefers-reduced-motion: reduce)` presence in CSS.

## Interfaces and data

No prop or engine signature changes.

## Tests

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | Existing 13 test files | All 38 existing tests keep passing unchanged | R1, R5 | existing |
| T2 | `test/CardAnimations.test.jsx` | Tapping **Tabu**, **Pas**, and **Corect** sets outgoing `data-swipe-direction` to `left`, `up`, and `right` while next card is immediately rendered | R1, R2 | new |
| T3 | `test/CardAnimations.test.jsx` | Two rapid **Corect** taps within 50ms both call `onOutcome` immediately without blocking | R3 | new |
| T4 | `test/CardAnimations.test.jsx` | `ActiveRoundScreen.module.css` includes `@media (prefers-reduced-motion: reduce)` | R4 | new |

Commands: `npm test`, `npm run lint`, `npm run build`.

## Placeholders and tech debt

None introduced.

## Size

- Production code: about 130 changed lines in 2 files; new runtime dependencies: none.
- Increment budget: fits (limit: 300 lines, 10 files, 1 runtime dependency).

## Risks

- Outgoing card text matching RTL `getByText` / `getByRole` queries during the 230ms window: mitigated by `aria-hidden="true"` on the outgoing card so all `getByRole` queries ignore it.
