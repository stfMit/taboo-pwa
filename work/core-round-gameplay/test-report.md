---
task: core-round-gameplay
artifact: test-report
round: 1
tested_commit: 6576b1e
verdict: pass
---

# Test report: core-round-gameplay, round 1

## Environment

- Node.js `v24.17.0`, Linux `6.18.33.1-microsoft-standard-WSL2 x86_64`, jsdom (`localStorage` mocked in Vitest) + local `vite preview` (`dist/`)

## Automated tests

- Test suite (`npm test`): 26 passed, 0 failed, 0 skipped (8 test files)
- Lint (`npm run lint`): 0 errors, 0 warnings
- Build (`npm run build`): succeeded (`dist/`)

| Plan test | Exists | Result |
| --- | --- | --- |
| T1 | yes (`test/App.test.jsx`, `test/SetupScreen.test.jsx`) | pass |
| T2 | yes (`test/round.test.js`) | pass |
| T3 | yes (`test/round.test.js`) | pass |
| T4 | yes (`test/RoundGameplay.test.jsx`) | pass |
| T5 | yes (`test/RoundGameplay.test.jsx`) | pass |
| T6 | yes (`test/RoundGameplay.test.jsx`) | pass |

## Acceptance criteria

| Requirement | Verified by | Result |
| --- | --- | --- |
| R1 | T1, T4 | pass |
| R2 | T2, T3, E1 | pass |
| R3 | T4, T5, E2 | pass |
| R4 | T3, T6, E1 | pass |
| R5 | T5, E1 | pass |
| R6 | T6, E1 | pass |

## Exploratory checks

| ID | Action | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| E1 | Run 22 card outcomes across the real 20-card `cards.ro.json` deck, call `finishRound`, attempt post-expiry outcome, then `advanceToNextTeam` | Safe deck recycle, counts `8/7/7` (`+1` net), post-expiry no-op (`true`), rotates to `activeTeamIndex: 1`, `phase: "handoff"` | `8 7 7 1 true 1 handoff` | pass |
| E2 | Start `vite preview --port 4173` on `dist/` and `curl http://localhost:4173/` | `HTTP/1.1 200 OK` serving built app | `HTTP/1.1 200 OK`, `Content-Type: text/html` | pass |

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
