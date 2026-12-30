---
task: card-deck-and-storage
artifact: docs-update
pr: https://github.com/stfMit/task-api/pull/2
---

# Documentation update: card-deck-and-storage

| Document | Change | Source |
| --- | --- | --- |
| `README.md` | Added starter deck/validator, pure deck engine, and versioned `localStorage` adapter to Features | `scope.md`, `plan.md` |
| `docs/ARCHITECTURE.md` | Added data/engine/storage components, `Card`/`Settings`/`ActiveMatch` entities, and decision `D9` (unified deck) | `scope.md`, `plan.md`, `dev-log.md` |
| `docs/ROADMAP.md` | Marked `card-deck-and-storage` done with PR `#2` and updated description to unified starter deck | `pr.md`, `scope.md` |
| `docs/TECH_DEBT.md` | Added `TD-card-deck-and-storage-1` (20 starter cards placeholder) | `tech-debt.md` |
| `docs/KNOWN_ISSUES.md` | No changes (no known issues recorded) | `test-report.md` |

## Proposed standards changes

- `docs/standards/data.md` (`DATA-3`, `DATA-4`): consider updating `DATA-3` and `DATA-4` to remove the `deckColor` requirement now that decision `D9` uses a single unified Romanian card deck.

The task files move to `work/done/card-deck-and-storage/` in the same commit.
