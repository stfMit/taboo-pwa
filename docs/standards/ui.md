# Mobile UI & UX standards

Scope: layout, styling, interaction design, audio/haptics and Romanian copy in `src/`. Rule IDs (`UI-<n>`) are cited in plans, critiques and reviews.

## UI-1. Mobile-first pass-and-play layout

Design primarily for portrait phones (`360px` to `430px` wide) held in one hand or shared side-by-side with an opposing supervisor. On wider screens, center the app in a phone-width column (`max-width: 480px`). Use `100dvh` (not `100vh`) and respect `env(safe-area-inset-top)` / `env(safe-area-inset-bottom)` so notches and mobile toolbars never clip buttons.

## UI-2. Large, unmistakable touch targets

Every interactive button is at least `48px × 48px` (primary round controls at least `56px` tall). Clearly separate **Corect**, **Pas** and **Tabu (Buzzer)** by position, color and icon/label so neither the clue-giver nor the opposing supervisor taps the wrong action under a 60-second clock.

## UI-3. Romanian player-facing copy with diacritics

All visible UI text — headings, buttons, team placeholders, die rule descriptions, in-app rules and Taboo cards — is in natural Romanian with proper diacritics (`ă, â, î, ș, ț`). Keep button labels short (1–3 words) so they fit on small phones without wrapping awkwardly.

## UI-4. Glanceable Taboo card hierarchy

During an active round, the screen shows only what matters right now:
- Top bar: active team name/color, remaining timer and active die rule badge (if not `T`).
- Center: high-contrast card with the **target word** clearly largest at the top and the **5 taboo words** cleanly spaced below.
- Bottom: fixed action bar within thumb reach.

## UI-5. Semantic HTML and accessibility

Use semantic elements (`<main>`, `<header>`, `<section>`, `<button type="button">`) instead of clickable `<div>`s. Maintain at least 4.5:1 text contrast. Announce critical state changes (round end, buzzer warning, timer low) with appropriate `aria-live` regions, and keep all controls keyboard-focusable for testing.

## UI-6. Synthesized audio and optional haptic feedback

Implement the Taboo warning buzzer and timer sounds with the browser's **Web Audio API** (no external MP3/WAV fetches), paired with optional `navigator.vibrate()` haptic feedback and a brief visual flash. Always provide a mute toggle in settings, unlock audio on user gesture, and degrade silently when Web Audio or vibration is unavailable.

## UI-7. Plain CSS / CSS Modules with design tokens

Style the app with CSS Modules (`*.module.css`) and shared CSS custom properties in `src/styles/tokens.css` (colors, spacing, typography, deck colors for Roșu, Albastru, Verde, Galben). Do not introduce heavy UI component frameworks.

## UI-8. Guard against accidental taps during play

Apply `user-select: none` and `touch-action: manipulation` on active game controls to prevent double-tap zoom or accidental text selection. Exiting an active match to Home/Setup always requires explicit confirmation.
