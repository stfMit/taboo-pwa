---
task: taboo-rubber-chicken-sound
artifact: plan
version: 1
scope_version: 1
answers_critique_round: 0
---

# Plan: Rubber chicken sound on Tabu button

## Summary

Bundle the user-supplied rubber chicken `.wav` at `public/sounds/taboo-buzzer.wav`, precache it in `vite.config.js` for offline PWA play, add a safe `playTabooSound()` helper in `src/audio/tabooSound.js`, and invoke it in `ActiveRoundScreen` only when **Tabu (`-1`)** is pressed.

## Context

- `vite.config.js`: `VitePWA` `includeAssets` and `workbox.globPatterns` need `sounds/taboo-buzzer.wav` and `wav`.
- `src/screens/ActiveRoundScreen.jsx`: `handleOutcome(outcome, scoringTeamId)` handles all outcome button taps.

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `public/sounds/taboo-buzzer.wav` | create | Bundled rubber chicken `.wav` copied from `/mnt/c/Users/brasb/Downloads/475734__dogwomble__rubber-chicken-1.wav` (`PWA-3`) |
| 2 | `vite.config.js` | modify | Add `"sounds/taboo-buzzer.wav"` to `includeAssets` and `wav` to `workbox.globPatterns` (`PWA-2`) |
| 3 | `src/audio/tabooSound.js` | create | Safe `playTabooSound()` helper using `HTMLAudioElement` with `currentTime = 0` and graceful fallback (`TEST-6`) |
| 4 | `src/screens/ActiveRoundScreen.jsx` | modify | Call `playTabooSound()` inside `handleOutcome` when `outcome === "taboo"` |
| 5 | `test/tabooSound.test.jsx` | create | Verify `.wav` asset exists, `playTabooSound` handles playback/rejections safely, and only **Tabu (`-1`)** triggers it (`TEST-3`, `TEST-6`) |

## Steps

### Step 1. Copy sound asset and update `vite.config.js`

- Copy `/mnt/c/Users/brasb/Downloads/475734__dogwomble__rubber-chicken-1.wav` to `public/sounds/taboo-buzzer.wav`.
- Add `"sounds/taboo-buzzer.wav"` to `includeAssets` and update `globPatterns` to `["**/*.{js,css,html,png,svg,webmanifest,wav}"]` in `vite.config.js`.

### Step 2. Create `src/audio/tabooSound.js` and wire `ActiveRoundScreen.jsx`

```javascript
let cachedAudio = null;

export function playTabooSound(AudioCtor = globalThis.Audio) {
  if (typeof AudioCtor !== "function") {
    return;
  }
  try {
    if (!cachedAudio || !(cachedAudio instanceof AudioCtor)) {
      cachedAudio = new AudioCtor("/sounds/taboo-buzzer.wav");
    }
    cachedAudio.currentTime = 0;
    const result = cachedAudio.play?.();
    if (result && typeof result.catch === "function") {
      result.catch(() => {});
    }
  } catch {
    // Degrade silently when browser blocks or lacks audio playback.
  }
}
```

- In `ActiveRoundScreen.jsx`, call `if (outcome === "taboo") { playTabooSound(); }` inside `handleOutcome`.

### Step 3. Add `test/tabooSound.test.jsx`

Verify `public/sounds/taboo-buzzer.wav` exists with `RIFF` header, `playTabooSound` calls `.play()` and swallows rejections, and tapping **Tabu (`-1`)** triggers it while **Corect (`+1`)** and **Pas (`0`)** do not.

## Interfaces and data

- `playTabooSound(AudioCtor?: typeof Audio) -> void`
- New runtime dependencies: none.

## Tests

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | Existing 14 test files | All 41 existing tests keep passing unchanged | R4 | existing |
| T2 | `test/tabooSound.test.jsx` | `public/sounds/taboo-buzzer.wav` exists with valid `RIFF` WAV header | R1, R4 | new |
| T3 | `test/tabooSound.test.jsx` | `playTabooSound` resets `currentTime`, invokes `.play()`, and degrades silently on rejection or missing `Audio` | R2, R4 | new |
| T4 | `test/tabooSound.test.jsx` | Clicking **Tabu (`-1`)** triggers `playTabooSound`; **Corect (`+1`)** and **Pas (`0`)** do not | R3, R4 | new |

Commands: `npm test`, `npm run lint`, `npm run build`.

## Placeholders and tech debt

None introduced.

## Size

- Production code: about 35 changed lines in 3 files; new runtime dependencies: none.
- Increment budget: fits (limit: 300 lines, 10 files, 1 runtime dependency).

## Risks

- `jsdom` does not implement `HTMLMediaElement.prototype.play`: mitigated by catching rejections and injecting/mocking `Audio` in tests (`TEST-6`).
