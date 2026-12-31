# Tech debt

Open shortcuts and placeholders. Each item comes from the `tech-debt.md` of a task or from a finding its code review accepted as debt; placeholders carry the same ID in a `TODO(<id>)` comment.

| ID | Location | Description | Removed by | Status |
| --- | --- | --- | --- | --- |
| TD-app-foundation-1 | `src/App.jsx` | `SetupPlaceholder` view replaces the real match setup screen while team management and rules configuration are out of scope | `game-setup` | resolved |
| TD-card-deck-and-storage-1 | `src/data/cards.ro.json` | Contains 20 curated starter Romanian cards instead of the full 200+ card library | `in-app-rules-and-full-deck` | open |
| TD-game-setup-1 | `src/App.jsx` | `HandoffPlaceholder` displays the initialized match summary until the real pass-the-phone handoff and active round screens are built | `core-round-gameplay` | resolved |
| TD-core-round-gameplay-1 | `src/App.jsx` | `RoundEndPlaceholder` shows basic round counts and next-team rotation until post-round card correction, live scoreboard, and match-end detection are built | `round-summary-and-scoreboard` | resolved |
