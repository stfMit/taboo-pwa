---
task: taboo-rubber-chicken-sound
artifact: scope
version: 1
status: confirmed
branch: taboo-rubber-chicken-sound
roadmap_item: new
---

# Scope: Rubber chicken sound on Tabu button

## Goal

Play the bundled rubber chicken sound effect (`63 KB` local `.wav`) whenever the player taps the **Tabu (`-1`)** button during an active round, working 100% offline with graceful fallback when audio is unavailable.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | Copy `475734__dogwomble__rubber-chicken-1.wav` into `public/sounds/taboo-buzzer.wav` and include `wav` in `vite.config.js` `workbox.globPatterns` and `includeAssets` so the sound is precached for offline PWA play (`PWA-2`, `PWA-3`). | Given `npm run build` completes, then `dist/sounds/taboo-buzzer.wav` exists and `dist/sw.js` precaches `sounds/taboo-buzzer.wav`. |
| R2 | Create a small audio helper (`src/audio/tabooSound.js`) exporting `playTabooSound()` that plays `/sounds/taboo-buzzer.wav` via `HTMLAudioElement` (resetting `currentTime = 0` so rapid taps replay immediately) and catches/ignores playback rejections or unsupported environments (`TEST-6`). | Given `playTabooSound()` is called in a browser or `jsdom`, then it invokes `.play()` without throwing even if `.play()` rejects or `Audio` is unavailable. |
| R3 | Call `playTabooSound()` in `ActiveRoundScreen` only when the **Tabu (`-1`)** button is tapped (never on **Corect** or **Pas**). | Given `ActiveRoundScreen`, when the user taps **Tabu (`-1`)**, then `playTabooSound()` is called once; when tapping **Corect** or **Pas**, it is not called. |
| R4 | Keep all 41 existing tests passing and add unit/UI tests verifying `playTabooSound` (including rejection safety) and that only **Tabu (`-1`)** triggers it. | Given `npm test` runs, then all existing tests and new Tabu sound tests pass. |

## Out of scope

- Any other sounds (Corect, Pas, countdown, time-up) or haptic vibration.
- Mute toggle UI (user requested a single sound on the Tabu button only).

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| Local `public/sounds/taboo-buzzer.wav` + `HTMLAudioElement` (`new Audio`) precached by Workbox | Plays the exact user-supplied rubber chicken `.wav`, tiny `63 KB` size, works offline, zero extra dependencies | None | chosen |
| Synthesized Web Audio API tone | No asset file | Cannot reproduce the user's rubber chicken sound | rejected |

## Constraints and assumptions

- Local asset only (`public/sounds/taboo-buzzer.wav`, `63 KB`), zero external URLs (`PWA-3`).
- Audio playback is triggered directly inside the **Tabu** click handler (user gesture) so mobile browsers allow playback without autoplay blocks.

## Impact

- Code areas touched: `public/sounds/taboo-buzzer.wav` (new), `vite.config.js`, `src/audio/tabooSound.js` (new), `src/screens/ActiveRoundScreen.jsx`, `test/tabooSound.test.jsx` (new).
- Blast radius: low — single isolated sound call on **Tabu** tap.
- Increment budget: fits (~35 changed lines across 3 production files, 0 new runtime dependencies).

## Split and placeholders

- None.

## Follow-ups

- None.

## Open questions

- None
