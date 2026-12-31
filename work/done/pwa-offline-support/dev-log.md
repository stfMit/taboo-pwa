---
task: pwa-offline-support
artifact: dev-log
plan_version: 1
round: 1
status: done
---

# Development log: pwa-offline-support

## Increment 1: 1 & 2. Install `vite-plugin-pwa`, generate icons, and configure `VitePWA`

- Commit: `ce110af` feat(pwa): configure vite-plugin-pwa manifest, icons and offline precaching
- Changes:
  - `package.json` & `package-lock.json`: added `vite-plugin-pwa@2.0.0` as `devDependency`.
  - `public/icons/icon-192.png`, `icon-512.png`, `icon-512-maskable.png`: generated local PNG icons (`#231F44` canvas, `#DEAAA5` emblem, safe-zone padding on maskable).
  - `index.html`: linked local `/icons/icon-192.png` for `icon` and `apple-touch-icon`.
  - `vite.config.js`: configured `VitePWA` (`registerType: "prompt"`, Romanian `manifest`, Workbox `globPatterns`).
- Decisions: generated icons with Node `zlib` so zero extra image-generation dependencies were added.
- Tests: verified `dist/manifest.webmanifest`, `dist/sw.js` (13 precached entries, 275.82 KiB), and `dist/icons/` on `npm run build`; PNG header test in Increment 2.
- Review focus: manifest fields (`PWA-1`), Workbox precache patterns (`PWA-2`), zero external URLs (`PWA-3`).
- Deviation from the plan: combined Steps 1 and 2 into one commit so `vite.config.js` and its referenced icons land together.

## Increment 2: 3 & 4. Add `registerPwaUpdate`, HomeScreen update banner, and tests

- Commit: `c20c32a` feat(pwa): add non-disruptive HomeScreen update banner and tests
- Changes:
  - `src/pwa/registerPwa.js`: safe `registerPwaUpdate(onNeedRefresh)` wrapper around `virtual:pwa-register`.
  - `src/screens/HomeScreen.jsx` & `.module.css`: added Romanian `role="status"` update banner (**"Actualizare disponibilă"** + **"Reîncarcă"**) below `.actions` when `updateAvailable` is `true`.
  - `src/App.jsx`: subscribed to `registerPwaUpdate` in `useEffect` and passed `updateAvailable` / `onApplyUpdate` to `HomeScreen` only (`PWA-5`).
  - `test/pwa.test.jsx`: added T2 (PNG icon signatures) and T3 (non-disruptive update banner on `HomeScreen`).
- Decisions: placed the update banner below `.actions` to preserve `App.test.jsx` T4 keyboard focus order (`TEST-7`).
- Tests: T1 (all 36 existing tests), T2, T3.
- Review focus: `serviceWorker` feature guard in `registerPwa.js` and `active` flag cleanup in `App.jsx` `useEffect` (`REACT-4`).
- Deviation from the plan: none.

## Commands

| Command | Result |
| --- | --- |
| test: `npm test` | 38 passed, 0 failed (13 test files) |
| lint: `npm run lint` | no problems (0 errors, 0 warnings) |
| build: `npm run build` | succeeded (`dist/sw.js`, `dist/manifest.webmanifest`, 13 precached entries) |

## Notes for testing

- Run `npm run build && npm run preview`, open Chrome DevTools → Application → Manifest & Service Workers to verify installability, then switch DevTools Network → Offline and reload to play a full Taboo match offline.
