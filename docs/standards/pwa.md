# PWA & client security standards

Scope: offline behavior, Web App Manifest, Service Worker, timers and client-side safety in `public/`, `vite.config.js` and `src/`. Rule IDs (`PWA-<n>`) are cited in plans, critiques and reviews.

## PWA-1. Installable Web App Manifest

Provide a valid Web App Manifest (`manifest.webmanifest`, generated or served via `vite-plugin-pwa`) with Romanian `name` and `short_name`, `lang: "ro"`, `display: "standalone"`, `orientation: "portrait"`, `start_url: "/"`, `theme_color`, `background_color`, and PNG icons in at least `192x192` and `512x512` (including a `maskable` icon).

## PWA-2. Complete offline gameplay

Configure `vite-plugin-pwa` (Workbox precaching) to cache the app shell, CSS, JavaScript bundles, icons and bundled Romanian card decks so that after the first load, the entire game plays cleanly in airplane mode.

## PWA-3. Zero runtime network dependencies

Never load external CDN fonts, remote icon libraries, remote audio files or third-party APIs at runtime. Everything needed to play Taboo is bundled locally in the build output.

## PWA-4. Drift-resistant round timers

Mobile browsers throttle `setInterval` when the screen dims or the tab briefly backgrounds. Compute remaining round time from timestamps (`endTimestamp - now`) rather than subtracting `1` on each tick. When paused, store remaining milliseconds and recompute `endTimestamp` on resume.

```javascript
export function getRemainingMs(endTimestamp, now) {
  return Math.max(0, endTimestamp - now);
}
```

## PWA-5. Non-disruptive Service Worker updates

Never force-reload the page automatically while a match or active round is in progress (`phase === "round"`). Prompt the user or apply pending Service Worker updates cleanly on the Home screen between games.

## PWA-6. Client-side security hygiene

- No `eval`, `new Function` or `dangerouslySetInnerHTML`.
- Validate all data parsed from `localStorage` before merging it into React state (`DATA-2`).
- Run `npm audit` before tagging a release; keep runtime dependencies minimal.
