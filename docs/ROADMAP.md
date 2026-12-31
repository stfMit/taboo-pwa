# Roadmap

Each item is one increment, developed as a task (see `AGENTS.md`). Status: planned or done.

| # | Slug | Increment | Status | Pull request |
| --- | --- | --- | --- | --- |
| 1 | app-foundation | Vite + React (JavaScript) setup, mobile-first layout shell and CSS design tokens, Romanian home screen, ESLint + Vitest + React Testing Library setup | done | [#1](https://github.com/stfMit/task-api/pull/1) |
| 2 | card-deck-and-storage | Unified Romanian Taboo card JSON schema with 20 curated starter cards, pure deck validator, Fisher-Yates shuffle/non-repeating draw engine, versioned `localStorage` adapter and unit tests | done | [#2](https://github.com/stfMit/task-api/pull/2) |
| 3 | game-setup | Romanian match setup screen (2+ teams with custom names and deck colors, round duration, game end condition: rounds, target score or total time) and pure match-initialization engine | done | [#3](https://github.com/stfMit/task-api/pull/3) |
| 4 | core-round-gameplay | Pass-the-phone handoff screen (hiding cards), active round screen with countdown hourglass timer, Taboo card display (target word + 5 taboo words), Corect (`+1`), Pas (`0`), Tabu (`-1`), pause/resume and timer expiry | done | [#4](https://github.com/stfMit/task-api/pull/4) |
| 5 | rule-changer-die | Optional pre-round rule-changer die with all 5 official variations (`T` Standard, Statuie, Ambele echipe `+1/-1`, Un singur ghicitor, Timp dublu 2 min), active-rule banner and two-team scoring controls | done | [#5](https://github.com/stfMit/task-api/pull/5) |
| 6 | round-summary-and-scoreboard | Post-round card review with tap-to-correct outcomes before finalizing, live team scoreboard, match-end detection and winner screen, plus resumable active match persistence in `localStorage` | done | [#6](https://github.com/stfMit/task-api/pull/6) |
| 7 | pwa-offline-support | Web App Manifest, mobile app icons (192x192, 512x512), Service Worker offline precaching via `vite-plugin-pwa`, non-disruptive update handling and mobile/offline installability checklist | done | [#7](https://github.com/stfMit/task-api/pull/7) |
| 8 | card-3d-and-swipe-animations | 3D playing-card deck styling on `ActiveRoundScreen` and directional swipe-away animations (**Tabu** left, **Pas** up, **Corect** right) with `prefers-reduced-motion` support | done | [#8](https://github.com/stfMit/task-api/pull/8) |
| 9 | deck-card-editor | Tap-to-zoom inline card editor (`CardEditorModal`), **+ Carte nouă**, and press-and-hold multi-select with corner checkboxes and top-left cancel, copy/move, and delete controls | done | [#13](https://github.com/stfMit/taboo-pwa/pull/13) |
| 10 | deck-ui-polish | Modern deck UI with inline SVG icons (`DeckIcons`), `🃏` count pills, elevated surfaces, and GPU-composited CSS animations with `prefers-reduced-motion` support | done | [#14](https://github.com/stfMit/taboo-pwa/pull/14) |

## Follow-ups

Items found while working on other tasks, not yet scheduled.

| Slug | Description | Found in |
| --- | --- | --- |
| None | | |
