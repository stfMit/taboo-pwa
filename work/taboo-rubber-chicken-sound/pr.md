---
task: taboo-rubber-chicken-sound
artifact: pr
branch: taboo-rubber-chicken-sound
base: main
updated_commit: none
pr: https://github.com/stfMit/task-api/pull/9
---

# feat(audio): play bundled rubber chicken sound on Tabu press

## Summary

Bundles the user-supplied rubber chicken `.wav` (`63 KB`) at `public/sounds/taboo-buzzer.wav`, precaches it in Workbox for 100% offline PWA playback, and plays it via a safe `HTMLAudioElement` helper (`src/audio/tabooSound.js`) whenever the **Tabu (`-1`)** button is tapped during an active round.

## Changes

- `public/sounds/taboo-buzzer.wav` & `vite.config.js`: bundled `.wav` asset and added `wav` / `sounds/taboo-buzzer.wav` to `VitePWA` offline precaching.
- `src/audio/tabooSound.js`: added `playTabooSound()` with `currentTime = 0` reset for rapid taps and silent fallback when audio is blocked/unavailable.
- `src/screens/ActiveRoundScreen.jsx`: invoked `playTabooSound()` only on **Tabu (`-1`)** taps.
- `test/tabooSound.test.jsx`: added tests for WAV header, playback/rejection safety, and **Tabu**-only triggering; all 41 existing tests pass unchanged.

## How to test

```bash
npm ci
npm test
npm run lint
npm run build
```

Manual check: run `npm run preview`, start a round, and tap **Tabu (`-1`)** to hear the rubber chicken sound (while **Corect** and **Pas** stay silent).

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
