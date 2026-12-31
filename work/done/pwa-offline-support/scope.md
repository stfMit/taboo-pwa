---
task: pwa-offline-support
artifact: scope
version: 1
status: confirmed
branch: pwa-offline-support
roadmap_item: pwa-offline-support
---

# Scope: PWA offline support & installability

## Goal

Players can install Taboo Pass & Play on their phone home screen and play completely offline after the first load, with non-disruptive Service Worker updates that never interrupt an active round.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | Configure `vite-plugin-pwa` (`2.0.0`, devDependency) in `vite.config.js` to generate a valid `manifest.webmanifest` (`PWA-1`) with Romanian `name` (`Taboo Pass & Play`), `short_name` (`Taboo`), `lang: "ro"`, `display: "standalone"`, `orientation: "portrait"`, `start_url: "/"`, `theme_color: "#231F44"`, `background_color: "#231F44"`, and `192x192` + `512x512` (`any` and `maskable`) PNG icons. | Given `npm run build` completes, when `dist/manifest.webmanifest` is parsed, then all required `PWA-1` fields and icon entries exist and reference existing files in `dist/`. |
| R2 | Add locally generated PNG app icons (`public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/icon-512-maskable.png`) and link `apple-touch-icon` + `icon` in `index.html` with zero external CDN URLs (`PWA-3`). | Given `public/icons/` and `index.html`, when `npm run build` runs, then all 3 valid PNG files are present in `dist/icons/` and `dist/index.html` links the manifest and icons locally. |
| R3 | Configure Workbox precaching (`generateSW`, `globPatterns: ["**/*.{js,css,html,png,svg,webmanifest}"]`) in `vite-plugin-pwa` so the entire app shell, styles, JS, icons, and bundled Romanian card deck work offline (`PWA-2`). | Given `npm run build` completes, when `dist/sw.js` is inspected, then Workbox precache entries include `index.html`, JS/CSS bundles, and icons. |
| R4 | Use `registerType: "prompt"` and register the Service Worker in a small client helper (`src/pwa/registerPwa.js`) wired into `App.jsx` so pending updates show a non-disruptive Romanian banner (**"Actualizare disponibilă"** + **"Reîncarcă"**) only on `HomeScreen`, never force-reloading during an active match/round (`PWA-5`). | Given an update is available while on `HomeScreen`, when the user sees the banner and taps **"Reîncarcă"**, then `updateServiceWorker(true)` is called; while in `"match"` screen, no update banner or reload interrupts play. |
| R5 | Add automated tests verifying the built/configured manifest fields, icon files, and non-disruptive update banner behavior (shown on Home, suppressed during active match). | Given `npm test` runs, then all new PWA tests and all 36 existing tests pass. |

## Out of scope

- Push notifications or background sync (no backend).
- Custom install-prompt modal (`beforeinstallprompt` hijacking); browsers handle native installability from the valid manifest + SW.

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| `vite-plugin-pwa` (`2.0.0`, Workbox `generateSW`) | Official Vite 8 support, zero-boilerplate precaching and manifest generation, matches `docs/standards/pwa.md` | Adds devDependency (allowed by `AGENTS.md` budget) | chosen |
| Hand-written `sw.js` | Zero dependencies | Error-prone cache invalidation and asset hashing | rejected |

Sources:

- https://vite-pwa-org.netlify.app/
- https://www.npmjs.com/package/vite-plugin-pwa

## Constraints and assumptions

- `vite-plugin-pwa@2.0.0` is a `devDependency` (does not count against the 1 runtime dependency budget in `AGENTS.md`).
- Zero external network requests at runtime (`PWA-3`).
- `npm test`, `npm run lint`, and `npm run build` must all pass with 0 warnings/errors.

## Impact

- Code areas touched: `package.json` & `package-lock.json`, `vite.config.js`, `index.html`, `public/icons/*.png` (new), `src/pwa/registerPwa.js` (new), `src/screens/HomeScreen.jsx` & `.module.css`, `src/App.jsx`, plus `test/pwa.test.jsx` (new).
- Blast radius: low — additive build/offline layer; in-app gameplay logic untouched.
- Increment budget: fits (~90 changed lines of production code across 5 files, 0 new runtime dependencies).

## Split and placeholders

- None.

## Follow-ups

- None.

## Open questions

- None
