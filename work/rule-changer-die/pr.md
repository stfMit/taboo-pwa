---
task: rule-changer-die
artifact: pr
branch: rule-changer-die
base: main
updated_commit: none
pr: https://github.com/stfMit/task-api/pull/5
---

# feat(rule-changer-die): optional Romanian rule-changer die with all 5 official variations

## Summary

Adds an optional Romanian rule-changer die toggle (**Zar reguli**, default `Activat`) to `SetupScreen`, implements all 5 official die faces (`T — Standard`, `Statuie`, `Ambele echipe`, `Un singur ghicitor`, `Timp dublu 2×`) in pure `src/engine/die.js`, lets players roll on `HandoffScreen` when enabled, shows the active-rule banner and 2× timer on `ActiveRoundScreen`, and renders one `+1` button per team (with no point loss to any team) during **Ambele echipe**.

## Changes

- `src/engine/die.js`: pure `DIE_FACES`, `getDieFace`, and `rollRuleDie(rng)`.
- `src/engine/match.js` & `src/engine/round.js`: added `config.useRuleDie`, `activeDieRule`, `setActiveDieRule`, `getRoundDurationSeconds` (2× on `double_time`), `scoringTeamId` in `applyCardOutcome` (`+1` to guessing team, `0` penalty to others), and reset to `"standard"` in `advanceToNextTeam`.
- `src/screens/SetupScreen.jsx`: added **Zar reguli** (`Activat` / `Dezactivat`) toggle.
- `src/screens/HandoffScreen.jsx` & `.module.css`: added **Aruncă zarul** and rolled rule display when `useRuleDie` is `true` (hidden when `false`).
- `src/screens/ActiveRoundScreen.jsx` & `.module.css`: added active-rule banner (`role="status"`) and per-team `+1` buttons on `both_teams`.
- `src/App.jsx`: wired die roll, doubled duration, `teams`, `activeDieRule`, and `scoringTeamId`.
- `test/die.test.js`, `test/RuleDie.test.jsx`, `test/match.test.js`: unit and RTL tests (T1–T6).

## How to test

```bash
npm ci
npm test
npm run lint
npm run build
```

Manual check: run `npm run preview`, toggle **Zar reguli** off to confirm the die is hidden on `HandoffScreen`, then toggle it on, roll **Timp dublu** (2× timer) and **Ambele echipe** (one `+1` button per team, no point loss), and verify the active-rule banner.

## Quality gates

| Gate | Task file | Result |
| --- | --- | --- |
| Plan critique | `critique.md`, round 1 | approved |
| Code review | `review.md`, round 1 | approved |
| Tests | `test-report.md`, round 1 | pass |

## Tech debt

- None

## Follow-ups

- None
