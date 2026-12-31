---
task: deck-ui-polish
artifact: pr
branch: deck-ui-polish
base: main
updated_commit: none
pr: https://github.com/stfMit/taboo-pwa/pull/14
---

# feat(decks): modernize deck UI with inline SVG icons and smooth animations

## Summary

Modernizes `DecksScreen`, `DeckDetailScreen`, and `CardEditorModal` with less text, crisp zero-dependency inline SVG icons (`DeckIcons`), `🃏` count pills, elevated card surfaces, and smooth GPU-composited CSS animations (modal zoom-in, tactile card lift/press, checkbox pop-in, selection toolbar slide-down) with `@media (prefers-reduced-motion: reduce)` support.

## Changes

- `src/components/DeckIcons.jsx`: Added 8 zero-dependency `aria-hidden="true"` inline SVG icons (`BackIcon`, `PlusIcon`, `TrashIcon`, `ResetIcon`, `SearchIcon`, `CloseIcon`, `TransferIcon`, `CheckIcon`).
- `src/screens/DecksScreen.jsx`, `src/screens/DeckDetailScreen.jsx`, `src/components/CardEditorModal.jsx`: Switched action buttons to compact icon-first controls preserving Romanian `aria-label`s and `title` tooltips, added `🃏` count pills and leading search icon.
- `src/screens/DecksScreen.module.css`: Added elevated card surfaces, pill actions, `backdrop-filter` modal backdrop, GPU-composited keyframes, and `@media (prefers-reduced-motion: reduce)` fallback.

## How to test

```bash
npm ci
npm test
npm run lint
npm run build
```

Manual check: run `npm run preview`, open **Pachete** -> **Pachet de bază**, verify icon buttons, `🃏` count pills, smooth modal zoom-in on tap, and smooth top-left selection toolbar slide-down on press-and-hold.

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
