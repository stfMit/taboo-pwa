---
task: pwa-offline-support
artifact: pr
branch: pwa-offline-support
base: main
updated_commit: none
pr: https://github.com/stfMit/task-api/pull/7
---

# feat(pwa-offline-support): Web App Manifest, mobile icons, Workbox offline precaching & non-disruptive updates

## Summary

Adds full Progressive Web App installability and offline gameplay via `vite-plugin-pwa@2.0.0`: generates a Romanian `manifest.webmanifest`, local `192×192` and `512×512` (`any` + `maskable`) PNG app icons, Workbox precaching of the entire app shell and bundled card deck, and a non-disruptive Service Worker update banner (**"Actualizare disponibilă"** + **"Reîncarcă"**) shown only on `HomeScreen` so active rounds are never interrupted.

## Changes

- `package.json`, `package-lock.json`, `vite.config.js`: added `vite-plugin-pwa@2.0.0` (`devDependency`) with `registerType: "prompt"`, Romanian `manifest`, and Workbox `globPatterns`.
- `public/icons/icon-192.png`, `icon-512.png`, `icon-512-maskable.png`, `index.html`: added local PNG icons and icon/apple-touch-icon links.
- `src/pwa/registerPwa.js`, `src/screens/HomeScreen.jsx` & `.module.css`, `src/App.jsx`: added safe SW registration and non-disruptive Home-only update banner (`PWA-5`).
- `test/pwa.test.jsx`: added tests for PNG icon signatures and update banner behavior; all 36 existing tests pass unchanged.

## How to test

```bash
npm ci
npm test
npm run lint
npm run build
```

Manual check: run `npm run preview`, open Chrome DevTools → Application → Manifest & Service Workers to verify installability, then switch DevTools Network → Offline and reload to play a full Taboo match offline.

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
