---
task: taboo-rubber-chicken-sound
artifact: dev-log
plan_version: 1
round: 1
status: done
---

# Development log: taboo-rubber-chicken-sound

## Increment 1: 1 & 2. Bundle rubber chicken sound, precache, and wire `ActiveRoundScreen`

- Commit: `f9f986b` feat(audio): play bundled rubber chicken sound on Tabu press
- Changes:
  - `public/sounds/taboo-buzzer.wav`: bundled `63 KB` rubber chicken `.wav`.
  - `vite.config.js`: added `"sounds/taboo-buzzer.wav"` to `includeAssets` and `wav` to `workbox.globPatterns` (`PWA-2`, `PWA-3`).
  - `src/audio/tabooSound.js`: added `playTabooSound(AudioCtor)` with `currentTime = 0` reset and silent fallback.
  - `src/screens/ActiveRoundScreen.jsx`: invoked `playTabooSound()` only when `outcome === "taboo"`.
- Decisions: cached the `Audio` instance in `tabooSound.js` so rapid **Tabu** taps replay cleanly without re-creating elements.
- Tests: covered by T2–T4 in Increment 2.
- Review focus: silent fallback on `.play()` rejection and **Tabu**-only triggering.
- Deviation from the plan: combined Steps 1 and 2 into one commit since the asset, config, and caller are a single cohesive change.

## Increment 2: 3. Add `tabooSound` tests

- Commit: `24707cf` test(audio): add Tabu rubber chicken sound tests
- Changes:
  - `test/tabooSound.test.jsx`: added T2 (`RIFF` WAV header check), T3 (playback + rejection/missing-Audio safety), and T4 (**Tabu**-only trigger in `ActiveRoundScreen`).
- Decisions: none.
- Tests: T2, T3, T4 (plus all 41 existing tests).
- Review focus: `vi.unstubAllGlobals()` cleanup in T4.
- Deviation from the plan: none.

## Commands

| Command | Result |
| --- | --- |
| test: `npm test` | 44 passed, 0 failed (15 test files) |
| lint: `npm run lint` | no problems (0 errors, 0 warnings) |
| build: `npm run build` | succeeded (`precache 15 entries`, 343.28 KiB) |

## Notes for testing

- Open `http://localhost:5173/` (live via HMR!), start a round, and tap **Tabu (`-1`)** to hear the rubber chicken sound (while **Corect** and **Pas** stay silent).
