---
task: deck-ui-polish
artifact: plan
version: 1
scope_version: 1
answers_critique_round: 0
---

# Plan: Modern deck UI, icons and smooth animations

## Summary

Introduce a zero-dependency inline SVG icon set (`src/components/DeckIcons.jsx`) and upgrade `DecksScreen`, `DeckDetailScreen`, `CardEditorModal`, and `DecksScreen.module.css` with compact icon-first controls, `🃏` count badges, elevated card surfaces, and smooth GPU-composited CSS animations with `@media (prefers-reduced-motion: reduce)` fallbacks.

## Context

- `src/screens/DecksScreen.jsx`, `src/screens/DeckDetailScreen.jsx`, `src/components/CardEditorModal.jsx`: Existing Romanian deck management screens (`UI-1`, `UI-2`, `UI-3`, `UI-5`).
- `src/screens/DecksScreen.module.css`: Shared CSS Module using tokens from `src/styles/tokens.css` (`UI-7`).
- `test/DecksScreen.test.jsx` & `test/DeckCardEditor.test.jsx`: Existing UI tests querying buttons by Romanian accessible names (`aria-label` / text).

## Files

| # | File | Action | Purpose |
| --- | --- | --- | --- |
| 1 | `src/components/DeckIcons.jsx` | create | Inline `aria-hidden="true"` SVG icons (`BackIcon`, `PlusIcon`, `TrashIcon`, `ResetIcon`, `SearchIcon`, `CloseIcon`, `TransferIcon`, `CheckIcon`) |
| 2 | `src/screens/DecksScreen.jsx` | modify | Compact icon buttons with Romanian `aria-label`s and `🃏` card-count pill (`UI-2`, `UI-3`, `UI-5`) |
| 3 | `src/screens/DeckDetailScreen.jsx` | modify | Icon header, search input with leading icon, elevated card tiles, and compact icon-first top-left selection toolbar |
| 4 | `src/components/CardEditorModal.jsx` | modify | Refined zoomed card layout with icon-accented **Anulează** / **Salvează** buttons |
| 5 | `src/screens/DecksScreen.module.css` | modify | Modern card/pill/icon-button styles and GPU-composited animations with `prefers-reduced-motion: reduce` fallback (`UI-1`, `UI-7`) |

## Steps

### Step 1. Create `src/components/DeckIcons.jsx`

Export lightweight functional icon components (`REACT-1`, `JS-6`), each rendering a `20×20` `viewBox="0 0 24 24"` `<svg aria-hidden="true" focusable="false">` with `stroke="currentColor"`, `fill="none"`, `strokeWidth="2"`, `strokeLinecap="round"`, `strokeLinejoin="round"`.

### Step 2. Modernize `DecksScreen.jsx`, `DeckDetailScreen.jsx`, and `CardEditorModal.jsx`

- `DecksScreen.jsx`: Use `<BackIcon />` (`aria-label="Înapoi"`), `<PlusIcon />` (`aria-label="Adaugă"`), `<ResetIcon />` (`aria-label="Resetează la implicit"`), `<TrashIcon />` (`aria-label={\`Șterge ${deck.name}\`}`), and a `🃏` count pill (`🃏 ${deck.cards.length}`).
- `DeckDetailScreen.jsx`: Use `<BackIcon />` (`aria-label="Înapoi"`), `<PlusIcon />` (`aria-label="+ Carte nouă"`), a `.searchWrap` with `<SearchIcon />`, and a compact top-left selection toolbar with `<CloseIcon />` (`aria-label="Anulează"`), `<TransferIcon />` + count badge (`aria-label={\`Mută / Copiază (${selectedIds.length})\`}`), and `<TrashIcon />` (`aria-label="Șterge"`).
- `CardEditorModal.jsx`: Pair **Anulează** with `<CloseIcon />` and **Salvează** with `<CheckIcon />` in a cleaner zoomed card layout.

### Step 3. Add modern styling & GPU-composited animations (`src/screens/DecksScreen.module.css`)

Add elevated surfaces, subtle borders/shadows, pill badges, `48×48` icon buttons (`UI-2`), and smooth animations (`modalFadeIn`, `cardZoomIn`, `toolbarSlideDown`, `checkPop`, tactile hover/press transitions). Disable spatial transforms inside `@media (prefers-reduced-motion: reduce)` while retaining brief opacity fades.

```css
@keyframes cardZoomIn {
  from { opacity: 0; transform: translateY(14px) scale(0.92); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

@media (prefers-reduced-motion: reduce) {
  .modalCard, .selectionBar, .transferPanel, .selectBox {
    animation-name: modalFadeIn;
  }
  .deckItem, .gridCard, .iconButton {
    transition: opacity 150ms ease, border-color 150ms ease;
    transform: none;
  }
}
```

## Interfaces and data

- New component module: `src/components/DeckIcons.jsx`
- All existing screen props and accessible Romanian button names remain compatible
- New runtime dependencies: none

## Tests

| ID | File | Checks | Requirement | New / existing |
| --- | --- | --- | --- | --- |
| T1 | `test/DecksScreen.test.jsx` | Icon buttons preserve Romanian `aria-label`s, `aria-hidden` SVGs, deck creation/deletion, and search filtering | R1, R2, R3 | existing (verify + extend) |
| T2 | `test/DeckCardEditor.test.jsx` | Zoomed `CardEditorModal` edit/add flow and multi-select icon toolbar transfer/delete | R3, R4 | existing |

Commands: `npm test`, `npm run lint`, `npm run build` (all must pass with 0 errors and 0 warnings). Also inspect `DecksScreen.module.css` for `@media (prefers-reduced-motion: reduce)` (R5).

## Placeholders and tech debt

| Placeholder | Why | Removed by |
| --- | --- | --- |
| None | Complete UI polish | — |

## Size

- Production code: about 185 changed/new lines of JS/JSX (+ ~120 lines CSS) in 5 files; new runtime dependencies: none
- Increment budget: fits (<= 300 lines JS/JSX, <= 10 files, 0 new runtime deps)

## Risks

- Changing visible text to icons could break existing Testing Library queries: mitigated by keeping exact Romanian `aria-label`s on every icon button (`UI-5`).
