---
task: deck-ui-polish
artifact: scope
version: 1
status: confirmed
branch: deck-ui-polish
roadmap_item: new
---

# Scope: Modern deck UI, icons and smooth animations

## Goal

Make the deck library (`DecksScreen`), card grid (`DeckDetailScreen`), and zoomed card editor (`CardEditorModal`) feel modern, clean, and tactile by replacing verbose button text with crisp inline SVG icons (plus playful `🃏` count badges) and adding smooth GPU-composited CSS animations with `prefers-reduced-motion` support.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | Zero-dependency inline SVG icon component (`src/components/DeckIcons.jsx`) for deck actions (back, add, delete, reset, search, close, transfer, check/save) | Given any icon-only action button in the deck screens, when inspected, then it renders an `aria-hidden="true"` inline SVG and keeps a clear Romanian `aria-label`. |
| R2 | Modernized `DecksScreen` with elevated deck cards, `🃏` card-count pill, and icon buttons for back, add deck, reset base deck, and delete custom deck | Given `DecksScreen`, when rendered, then every deck row shows its name, `🃏` count badge, and compact icon action buttons while preserving all existing flows and accessible names. |
| R3 | Modernized `DeckDetailScreen` with icon header (back, `+` add card), search input with leading search icon, elevated card tiles, and compact icon-first top-left selection toolbar | Given `DeckDetailScreen` in normal and multi-select modes, when rendered, then header, search, and top-left toolbar use compact icons with Romanian `aria-label`s and `48px` minimum touch targets. |
| R4 | Modernized `CardEditorModal` with elevated zoomed card styling and refined target/taboo input hierarchy | Given `CardEditorModal`, when opened, then it displays the zoomed card with clean visual hierarchy, inline inputs, and icon-accented **Anulează** / **Salvează** buttons. |
| R5 | Smooth GPU-composited CSS transitions and keyframes (modal zoom-in, card press/hover lift, checkbox pop-in, toolbar slide-down, transfer panel reveal) with `prefers-reduced-motion: reduce` fallback | Given `DecksScreen.module.css`, when `@media (prefers-reduced-motion: reduce)` is active, then spatial transforms (`scale`/`translate`) are disabled while subtle opacity transitions remain. |

## Out of scope

- Changing deck data structures, `localStorage` persistence, or gameplay screens (`ActiveRoundScreen`, `HandoffScreen`, `SetupScreen`).
- Adding external icon or animation libraries (`lucide-react`, `framer-motion`).

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| Inline SVG icons + CSS transitions/keyframes | Zero dependencies, crisp at all DPIs, inherits `currentColor`, 60fps GPU-composited | Small SVG component file to maintain | chosen |
| Unicode emojis only | Zero SVG markup | Inconsistent rendering across iOS/Android/Windows | rejected |
| `lucide-react` / `framer-motion` | Rich ecosystem | Adds runtime dependencies and bundle size for a handful of icons/animations | rejected |

Sources:

- [MDN `prefers-reduced-motion`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
- [web.dev Animations & performance](https://web.dev/articles/animations-guide)

## Constraints and assumptions

- Plain JavaScript (ES Modules), React 19, Vite 8, CSS Modules, zero new runtime dependencies.
- All existing automated tests (`test/DecksScreen.test.jsx`, `test/DeckCardEditor.test.jsx`) must continue to pass without losing accessible Romanian button names (`aria-label`).

## Impact

- Code areas touched: `src/components/DeckIcons.jsx` (new), `src/screens/DecksScreen.jsx`, `src/screens/DeckDetailScreen.jsx`, `src/components/CardEditorModal.jsx`, `src/screens/DecksScreen.module.css`.
- Blast radius: low — purely visual/presentational polish on deck management screens.
- Increment budget: fits (~190 lines JS/JSX + CSS updates across 5 production files, 0 new runtime dependencies).

## Split and placeholders

None — fits in a single increment.

## Follow-ups

- None

## Open questions

- None
