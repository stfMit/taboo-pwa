# Testing standards

Scope: automated unit/UI tests in `test/` (or colocated `*.test.js` / `*.test.jsx`) and manual mobile/PWA verification. Rule IDs (`TEST-<n>`) are cited in plans, critiques and reviews.

## TEST-1. Vitest and React Testing Library

Automated tests use **Vitest** (`vitest`), **React Testing Library** (`@testing-library/react`, `@testing-library/user-event`) and `jsdom`. `npm test` runs `vitest run` without watch mode and exits with a non-zero code on failure.

## TEST-2. Pure engine tests run without DOM

Test all game logic in `src/engine/` directly as pure JavaScript functions (scoring, `Pas` zero-penalty, `Tabu` `-1` penalty, all 5 rule-changer die effects, deck draw/reshuffle, timer math and match-end detection). These tests must be fast and deterministic.

```javascript
import { describe, it, expect } from "vitest";
import { applyCardOutcome } from "../src/engine/game.js";

describe("applyCardOutcome", () => {
  it("deducts 1 point from the active team on a taboo buzzer", () => {
    const next = applyCardOutcome(initialRoundState, { type: "taboo" });
    expect(next.teams[0].score).toBe(-1);
  });
});
```

## TEST-3. UI tests interact like a player

Component and screen tests query elements by accessible role, label or visible Romanian text (`getByRole`, `getByText`, `getByLabelText`) and trigger actions with `userEvent`. Never assert internal React state, hook internals or CSS class names.

## TEST-4. Essential tests only

For each requirement: one test for the success path, plus tests for the edge cases that protect game rules or data integrity (timer hitting zero, two-team die scoring `+1/-1`, deck exhaustion reshuffle, corrupted `localStorage`, handoff hiding the card). Avoid exhaustive combinatorial matrices.

## TEST-5. Independent and deterministic tests

Every test sets up its own state, clears `localStorage` in `beforeEach` and cleans up DOM/mocks in `afterEach`. Use `vi.useFakeTimers()` for countdown behavior and pass deterministic RNG functions to shuffle/die helpers so tests never flake.

## TEST-6. No real external services or browser hardware assumptions

Mock `AudioContext` / Web Audio and `navigator.vibrate` cleanly in tests. Never make real network requests during automated tests.

## TEST-7. Existing tests keep passing

A task never deletes or weakens an existing test to make the suite pass. A test changes only when its requirement changed, and `plan.md` documents why.

## TEST-8. Repeatable manual mobile and PWA checks

Manual checks are kept documented in `README.md` (starting the app with `npm run preview`, testing in a mobile portrait viewport such as `390x844`, verifying a full pass-and-play turn with buzzer audio, and verifying offline gameplay in DevTools Network → Offline).
