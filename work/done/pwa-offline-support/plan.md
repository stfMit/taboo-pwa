---
task: pwa-offline-support
artifact: plan
version: 1
scope_version: 1
answers_critique_round: 0
---

# Plan: PWA offline support & installability

## Summary

Install `vite-plugin-pwa@2.0.0` (`devDependency`), generate local PNG app icons (`192×192`, `512×512`, `512×512 maskable`), configure `manifest.webmanifest` and Workbox offline precaching in `vite.config.js`, and add a non-disruptive Service Worker update banner on `HomeScreen` (`registerType: "prompt"`, `PWA-5`) that never interrupts an active match.

## Context

- `vite.config.js`: currently uses `vitest/config` with `react()`.
- `index.html`: already sets `lang="ro"`, `viewport-fit=cover`, and `theme-color: #231F44`.
- `docs/standards/pwa.md`: defines `PWA-1` through `PWA-6`.
- `test/App.test.jsx` (T4): expects `"Joc nou"` to be the first focusable button on `HomeScreen` (`TEST-7`).

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `package.json`, `package-lock.json` | modify | Add `vite-plugin-pwa@2.0.0` as `devDependency` |
| 2 | `public/icons/icon-192.png`, `icon-512.png`, `icon-512-maskable.png` | create | Local PNG app icons (`#231F44` background + `#DEAAA5` badge, `PWA-1`, `PWA-3`) |
| 3 | `index.html` | modify | Add local `<link rel="icon">` and `<link rel="apple-touch-icon">` |
| 4 | `vite.config.js` | modify | Configure `VitePWA` (`registerType: "prompt"`, Romanian `manifest`, Workbox `globPatterns`, `PWA-1`, `PWA-2`) |
| 5 | `src/pwa/registerPwa.js` | create | Safe client wrapper around `virtual:pwa-register` (`registerSW`) for non-disruptive updates (`PWA-5`) |
| 6 | `src/screens/HomeScreen.jsx` & `.module.css` | modify | Render Romanian update banner (**"Actualizare disponibilă"** + **"Reîncarcă"**) below actions when `updateAvailable` is `true` |
| 7 | `src/App.jsx` | modify | Subscribe to `registerPwaUpdate` in `useEffect` (`REACT-4`) and pass `updateAvailable` / `onApplyUpdate` to `HomeScreen` only |
| 8 | `test/pwa.test.jsx` | create | Verify PNG icon files, manifest config, and non-disruptive update banner on Home vs suppressed in match (`TEST-3`) |

## Steps

### Step 1. Install `vite-plugin-pwa@2.0.0` and generate local PNG icons

- Run `npm install -D vite-plugin-pwa@2.0.0`.
- Generate `public/icons/icon-192.png`, `public/icons/icon-512.png`, and `public/icons/icon-512-maskable.png` as valid local PNGs (`#231F44` canvas, `#DEAAA5` centered square/circle emblem, safe-zone padding on maskable).
- Update `index.html` to link `/icons/icon-192.png` (`icon` and `apple-touch-icon`).

### Step 2. Configure `VitePWA` in `vite.config.js`

```javascript
VitePWA({
  registerType: "prompt",
  includeAssets: ["icons/icon-192.png", "icons/icon-512.png", "icons/icon-512-maskable.png"],
  manifest: {
    name: "Taboo Pass & Play",
    short_name: "Taboo",
    lang: "ro",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    theme_color: "#231F44",
    background_color: "#231F44",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
    ]
  },
  workbox: {
    globPatterns: ["**/*.{js,css,html,png,svg,webmanifest}"]
  }
})
```

### Step 3. Add `src/pwa/registerPwa.js` and wire `HomeScreen` & `App.jsx`

- `src/pwa/registerPwa.js`: export `registerPwaUpdate(onNeedRefresh)` which dynamically imports `virtual:pwa-register` when `"serviceWorker" in navigator` (returning a no-op function in test/unsupported environments) and calls `registerSW({ onNeedRefresh })`.
- `App.jsx`: in `useEffect`, call `registerPwaUpdate(() => setUpdateAvailable(true))`, storing the returned `updateSW` function in a ref. Pass `updateAvailable` and `onApplyUpdate={() => updateSwRef.current?.(true)}` to `HomeScreen` only — never to `SetupScreen` or match screens (`PWA-5`).
- `HomeScreen.jsx`: render `<div role="status">` with **"Actualizare disponibilă"** and **"Reîncarcă"** button (`>= 48px`) below `.actions` when `updateAvailable` is `true` so `App.test.jsx` T4 tab order stays unchanged (`TEST-7`).

### Step 4. Add `test/pwa.test.jsx` and verify build outputs

Run `npm test && npm run lint && npm run build`, and verify `dist/manifest.webmanifest` and `dist/sw.js` are generated.

## Interfaces and data

- `registerPwaUpdate(onNeedRefresh: () => void) -> Promise<(reloadPage?: boolean) => Promise<void>>`
- `HomeScreen({ onStartNewGame, hasSavedMatch, onResumeGame, updateAvailable, onApplyUpdate })`
- New devDependency: `vite-plugin-pwa@2.0.0`. New runtime dependencies: none.

## Tests

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | Existing 12 test files | All 36 existing tests keep passing unchanged | R5 | existing |
| T2 | `test/pwa.test.jsx` | All 3 PNG icons in `public/icons/` exist and have valid PNG signatures | R2, R5 | new |
| T3 | `test/pwa.test.jsx` | `HomeScreen` shows **"Actualizare disponibilă"** + **"Reîncarcă"** when `updateAvailable` is `true` and triggers `onApplyUpdate`; hidden when `false` | R4, R5 | new |

Commands: `npm test`, `npm run lint`, `npm run build` (plus inspecting `dist/manifest.webmanifest` and `dist/sw.js`).

## Placeholders and tech debt

None introduced.

## Size

- Production code: about 90 changed lines in 5 files; new runtime dependencies: none (`vite-plugin-pwa@2.0.0` is a devDependency).
- Increment budget: fits (limit: 300 lines, 10 files, 1 runtime dependency).

## Risks

- `virtual:pwa-register` in Vitest `jsdom`: mitigated by guarding `registerPwaUpdate` behind `typeof navigator !== "undefined" && "serviceWorker" in navigator` and mocking `src/pwa/registerPwa.js` in unit tests.
