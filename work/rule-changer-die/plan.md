---
task: rule-changer-die
artifact: plan
version: 1
scope_version: 1
answers_critique_round: 0
---

# Plan: Rule-changer die

## Summary

Add an optional Romanian rule-changer die toggle (**Zar reguli**, default `Activat`) to `SetupScreen` and `createMatch`, implement pure die definitions and `rollRuleDie(rng)` in `src/engine/die.js`, allow rolling before each round on `HandoffScreen` when enabled, show the active-rule banner and 2× timer on `ActiveRoundScreen`, and render per-team `+1` guess buttons (with no point loss) during **Ambele echipe**.

## Context

- `src/engine/match.js`: `createMatch` builds initial `MatchState`; `test/match.test.js` T2 asserts exact `MatchState` shape (`TEST-7`: updated to include `config.useRuleDie: true` and `activeDieRule: "standard"` per R1/R4).
- `src/engine/round.js`: `startRound`, `applyCardOutcome`, `advanceToNextTeam` manage round transitions.
- `src/screens/SetupScreen.jsx`, `HandoffScreen.jsx`, `ActiveRoundScreen.jsx`, `src/App.jsx`: existing screens to extend cleanly.

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `src/engine/die.js` | create | Pure `DIE_FACES`, `getDieFace(id)`, and `rollRuleDie(rng)` (`JS-7`) |
| 2 | `src/engine/match.js` | modify | Add `config.useRuleDie` (default `true`) and `activeDieRule: "standard"` to `createMatch` |
| 3 | `src/engine/round.js` | modify | Add `setActiveDieRule`, `getRoundDurationSeconds`, `scoringTeamId` in `applyCardOutcome`, and reset `activeDieRule` in `advanceToNextTeam` |
| 4 | `src/screens/SetupScreen.jsx` | modify | Add **"Zar reguli"** (`Activat` / `Dezactivat`) chip group (default `Activat`) |
| 5 | `src/screens/HandoffScreen.jsx` & `.module.css` | modify | Show **"Aruncă zarul"** and rolled rule box when `match.config.useRuleDie` is `true` (`REACT-9`) |
| 6 | `src/screens/ActiveRoundScreen.jsx` & `.module.css` | modify | Show active-rule banner when `activeDieRule !== "standard"` and per-team `+1` buttons when `"both_teams"` (`UI-2`, `UI-8`) |
| 7 | `src/App.jsx` | modify | Wire `onRollDie`, `getRoundDurationSeconds`, `activeDieRule`, `teams`, and `{ type, scoringTeamId }` outcome |
| 8 | `test/match.test.js` | modify | Update T2 expected `MatchState` for `useRuleDie: true` and `activeDieRule: "standard"` (`TEST-7`) |
| 9 | `test/die.test.js` | create | Pure unit tests for `rollRuleDie`, `getRoundDurationSeconds`, `both_teams` scoring, and reset (`TEST-2`) |
| 10 | `test/RuleDie.test.jsx` | create | RTL UI tests for setup toggle, handoff die roll/hide, active-rule banner, double time, and per-team `+1` (`TEST-3`) |

## Steps

### Step 1. Create pure die module (`src/engine/die.js`)

Export `DIE_FACES` (frozen array of 5 objects: `{ id, label, description }`):
- `standard`: `T — Standard` — `Reguli normale de Taboo.`
- `statue`: `Statuie` — `Cel care explică stă nemișcat; adversarul ține telefonul.`
- `both_teams`: `Ambele echipe` — `Orice echipă poate ghici (+1 punct, fără penalizare).`
- `one_guesser`: `Un singur ghicitor` — `Doar un coechipier poate ghici; restul tac.`
- `double_time`: `Timp dublu` — `Timp dublu pentru această rundă (2×).`

Export `getDieFace(id)` (falls back to `DIE_FACES[0]`) and `rollRuleDie(rng = Math.random)` (`JS-7`).

### Step 2. Extend `src/engine/match.js` and `src/engine/round.js`

- In `createMatch`: set `config.useRuleDie = config.useRuleDie ?? true` and `activeDieRule: "standard"`.
- In `src/engine/round.js`:
  - `setActiveDieRule(match, dieRuleId)`: returns `{ ...match, activeDieRule: dieRuleId }` (only in `"handoff"` phase).
  - `getRoundDurationSeconds(match)`: returns `match.activeDieRule === "double_time" ? match.config.roundDurationSeconds * 2 : match.config.roundDurationSeconds`.
  - `applyCardOutcome(match, outcome, cards, { scoringTeamId = null, rng = Math.random } = {})`: when `outcome === "correct"` and `scoringTeamId` is provided, awards `+1` to that team and `0` to all other teams; records `scoringTeamId` on the `RoundEvent`.
  - `advanceToNextTeam(match)`: resets `activeDieRule: "standard"`.

```javascript
const targetTeamId =
  outcome === "correct" && scoringTeamId ? scoringTeamId : activeTeam.id;
const teams = match.teams.map((team) =>
  team.id === targetTeamId ? { ...team, score: team.score + delta } : team
);
```

### Step 3. Update `SetupScreen`, `HandoffScreen`, `ActiveRoundScreen`, and `App.jsx`

- `SetupScreen`: add `useRuleDie` state (default `true`) with a `<fieldset>` **Zar reguli** (`Activat` / `Dezactivat`, `aria-pressed`) and include `useRuleDie` in submitted `config`.
- `HandoffScreen`: accept `onRollDie` prop; when `match.config.useRuleDie` is `true`, render a die box showing the current `getDieFace(match.activeDieRule)` label/description and **"Aruncă zarul"** button (`min-height: var(--touch-target-min)`). When `false`, render nothing for the die.
- `ActiveRoundScreen`: accept `teams` and `activeDieRule` props. When `activeDieRule !== "standard"`, render a prominent Romanian rule banner (`role="status"`). When `activeDieRule === "both_teams"`, render one `+1` button per team (`key={t.id}`, styled with `color_${t.color}`, `onClick={() => onOutcome("correct", t.id)}`) above a compact **Tabu (`-1`)** / **Pas (`0`)** row.
- `App.jsx`: pass `onRollDie={() => setActiveMatch((m) => setActiveDieRule(m, rollRuleDie().id))}` to `HandoffScreen`, pass `durationSeconds={getRoundDurationSeconds(activeMatch)}`, `teams={activeMatch.teams}`, `activeDieRule={activeMatch.activeDieRule}` to `ActiveRoundScreen`, and forward `(outcome, scoringTeamId)` to `applyCardOutcome`.

### Step 4. Update `test/match.test.js` and add `test/die.test.js` & `test/RuleDie.test.jsx`

Run `npm test && npm run lint && npm run build`.

## Interfaces and data

- `src/engine/die.js`: `DIE_FACES`, `getDieFace(id)`, `rollRuleDie(rng)`
- `src/engine/round.js`: `setActiveDieRule(match, id)`, `getRoundDurationSeconds(match)`, `applyCardOutcome(match, outcome, cards, { scoringTeamId, rng })`
- `MatchState`: adds `config.useRuleDie: boolean` and `activeDieRule: string`.
- New runtime dependencies: none.

## Tests

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | `test/match.test.js`, `test/App.test.jsx`, `test/SetupScreen.test.jsx`, `test/RoundGameplay.test.jsx` | Existing suite passes; T2 updated for `useRuleDie: true` and `activeDieRule: "standard"` | R1, R4 | existing (T2 updated) |
| T2 | `test/die.test.js` | `rollRuleDie` deterministically covers all 5 faces; `getRoundDurationSeconds` doubles on `double_time` | R2, R4 | new |
| T3 | `test/die.test.js` | `applyCardOutcome` with `scoringTeamId` awards `+1` to that team with `0` penalty to others; `advanceToNextTeam` resets `activeDieRule` to `"standard"` | R4, R6 | new |
| T4 | `test/RuleDie.test.jsx` | Toggling **"Zar reguli"** to `Dezactivat` hides **"Aruncă zarul"** on `HandoffScreen`; enabled shows it and updates rule without leaking cards | R1, R3 | new |
| T5 | `test/RuleDie.test.jsx` | Rolling `double_time` starts timer at `2×` duration and shows active-rule banner | R4, R5 | new |
| T6 | `test/RuleDie.test.jsx` | Rolling `both_teams` renders one `+1` button per team; tapping Team 2 awards `+1` to Team 2 with no loss to Team 1 | R5, R6 | new |

Commands: `npm test`, `npm run lint`, `npm run build`.

## Placeholders and tech debt

None introduced.

## Size

- Production code: about 220 changed lines in 8 files; new runtime dependencies: none.
- Increment budget: fits (limit: 300 lines, 10 files, 1 runtime dependency).

## Risks

- Testing random die rolls in `RuleDie.test.jsx`: mitigated by mocking `Math.random` with `vi.spyOn(Math, "random")` and restoring in `afterEach`.
