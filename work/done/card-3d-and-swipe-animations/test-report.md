---
task: card-3d-and-swipe-animations
artifact: test-report
round: 1
tested_commit: 9befef2
verdict: pass
---

# Test report: card-3d-and-swipe-animations, round 1

## Environment

- Node.js `v24.17.0`, Linux `6.18.33.1-microsoft-standard-WSL2 x86_64`, jsdom + local Vite dev server (`http://localhost:5173/`)

## Automated tests

- Test suite (`npm test`): 41 passed, 0 failed, 0 skipped (14 test files)
- Lint (`npm run lint`): 0 errors, 0 warnings
- Build (`npm run build`): succeeded (`dist/`)

| Plan test | Exists | Result |
| --- | --- | --- |
| T1 | yes (all 13 existing test files) | pass |
| T2 | yes (`test/CardAnimations.test.jsx`) | pass |
| T3 | yes (`test/CardAnimations.test.jsx`) | pass |
| T4 | yes (`test/CardAnimations.test.jsx`) | pass |

## Acceptance criteria

| Requirement | Verified by | Result |
| --- | --- | --- |
| R1 | T1, T2, E1 | pass |
| R2 | T2, E1 | pass |
| R3 | T3 | pass |
| R4 | T4, E1 | pass |
| R5 | T1, T2, T3, T4 | pass |

## Exploratory checks

| ID | Action | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| E1 | Inspect production CSS bundle in `dist/assets/*.css` for keyframes and reduced-motion query | Contains `swipeLeft`, `swipeRight`, `swipeUp`, `cardEnter`, `prefers-reduced-motion` | `true true true true true` | pass |
| E2 | `curl http://localhost:5173/` against running Vite dev server | `HTTP/1.1 200 OK` | `HTTP/1.1 200 OK`, `Content-Type: text/html` | pass |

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
