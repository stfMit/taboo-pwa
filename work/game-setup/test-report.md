---
task: game-setup
artifact: test-report
round: 1
tested_commit: 32b89c0
verdict: pass
---

# Test report: game-setup, round 1

## Environment

- Node.js `v24.17.0`, Linux `6.18.33.1-microsoft-standard-WSL2 x86_64`, jsdom (`localStorage` mocked in Vitest) + local `vite preview` (`dist/`)

## Automated tests

- Test suite (`npm test`): 22 passed, 0 failed, 0 skipped (6 test files)
- Lint (`npm run lint`): 0 errors, 0 warnings
- Build (`npm run build`): succeeded (`dist/`)

| Plan test | Exists | Result |
| --- | --- | --- |
| T1 | yes (`test/App.test.jsx`) | pass |
| T2 | yes (`test/match.test.js`) | pass |
| T3 | yes (`test/match.test.js`) | pass |
| T4 | yes (`test/SetupScreen.test.jsx`) | pass |
| T5 | yes (`test/SetupScreen.test.jsx`) | pass |
| T6 | yes (`test/SetupScreen.test.jsx`) | pass |
| T7 | yes (`test/SetupScreen.test.jsx`) | pass |

## Acceptance criteria

| Requirement | Verified by | Result |
| --- | --- | --- |
| R1 | T1, E3 | pass |
| R2 | T3, T4 | pass |
| R3 | T5 | pass |
| R4 | T5, E1 | pass |
| R5 | T3, T6, E2 | pass |
| R6 | T2, T3, E1 | pass |
| R7 | T7 | pass |

## Exploratory checks

| ID | Action | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| E1 | Invoke `createMatch` with real 20-card `src/data/cards.ro.json`, 3 teams, `60s`, `time: 30` | Returns `phase: "handoff"`, 3 teams, 20 shuffled `deckOrder` IDs | `handoff`, 3 teams, 20 IDs, `60s`, `time` | pass |
| E2 | Invoke `validateSetupConfig` with `"Ă"` and `"ă"` | Rejects case-insensitive `ro-RO` duplicate with Romanian error | `valid: false`, `"Numele echipelor trebuie să fie unice."` | pass |
| E3 | Start `vite preview --port 4173` on `dist/` and `curl http://localhost:4173/` | `HTTP/1.1 200 OK` serving Romanian HTML shell | `HTTP/1.1 200 OK`, `<!doctype html><html lang="ro">` | pass |

## Failures

| ID | Description | Steps to reproduce | Severity |
| --- | --- | --- | --- |
| None | | | |

## Known issues to record

| Description | Severity |
| --- | --- |
| None | |

## Decision

Pass: continue with `task-gitops`.
