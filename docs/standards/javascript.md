# JavaScript standards

Scope: all JavaScript and JSX in `src/` and `test/`. Rule IDs (`JS-<n>`) are cited in plans, critiques and reviews.

## JS-1. Names say what the code does, in English

`camelCase` for variables, functions and hooks (`useRoundTimer`), `UPPER_SNAKE_CASE` for fixed constants, `PascalCase` for React components and classes. Names describe the purpose, not the type.

```javascript
const DEFAULT_ROUND_SECONDS = 60;
function drawNextCard(deck, usedIds) {}
function TabooCard({ card }) {}
```

## JS-2. `const` by default

`let` only for variables that get a new value, `var` never. A reader sees at once what can change.

## JS-3. Strict comparisons and explicit conversions

`===` and `!==`, never `==` and `!=`. Convert explicitly with `Number()`, `String()` or `Boolean()` when reading form inputs or stored values.

## JS-4. Small functions with one responsibility

A function that draws a card, updates the score and saves to `localStorage` does three things. Split it: each part can be understood, tested and reused alone.

## JS-5. Comments explain why, not what

```javascript
// Skip (Pas) never deducts points according to the official Taboo rules.
```

## JS-6. ES Modules, not globals

Use ES Modules (`import`, `export`) throughout `src/` and `test/`. Each file exports only what other files use. Never attach application state to `window` or `globalThis`.

## JS-7. Pure game logic, side effects at the edges

Game rules in `src/engine/` (scoring, turn rotation, die rule effects, deck draw, timer math) are pure functions: no DOM calls, no `localStorage`, no hidden `Date.now()` or `Math.random()`. Pass timestamps or an optional `rng = Math.random` parameter so unit tests stay deterministic. Side effects (timers, Web Audio, vibration, `localStorage`) stay in hooks, `src/audio/` and `src/storage/`.

```javascript
export function rollRuleDie(rng = Math.random) {
  const index = Math.floor(rng() * DIE_FACES.length);
  return DIE_FACES[index];
}
```

## JS-8. Immutable updates

Never mutate arrays, cards, teams or React state objects in place. Return new objects and arrays with spread syntax, `map`, `filter` or `toSorted`.

```javascript
export function updateTeamScore(teams, teamId, delta) {
  return teams.map((team) =>
    team.id === teamId ? { ...team, score: team.score + delta } : team
  );
}
```

## JS-9. Missing values with `??` and `?.`

`??` gives a default only for `null` and `undefined` (never `0` or `""`, which matters for scores of `0`); `?.` reads properties of values that may be absent.

## JS-10. Linting passes

`npm run lint` (ESLint flat config with `@eslint/js`, `eslint-plugin-react`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, plus `eqeqeq`, `prefer-const` and `no-var`) reports zero errors and zero warnings.
