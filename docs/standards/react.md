# React standards

Scope: all React components, hooks and state management in `src/`. Rule IDs (`REACT-<n>`) are cited in plans, critiques and reviews.

## REACT-1. Functional components and Hooks only

Write all UI as functional components using React Hooks (`useState`, `useReducer`, `useEffect`, `useRef`, `useMemo`). No class components.

## REACT-2. Thin components, logic in engine and reducer

Components render state and forward user events; they do not contain Taboo scoring rules, deck shuffling or die calculations. Put match state transitions in a pure reducer in `src/engine/` and connect it via `useReducer`.

```jsx
function ActiveRoundScreen({ card, onCorrect, onPass, onTaboo }) {
  return (
    <main>
      <TabooCard card={card} />
      <RoundControls onCorrect={onCorrect} onPass={onPass} onTaboo={onTaboo} />
    </main>
  );
}
```

## REACT-3. Single source of truth; derive values during render

Never duplicate computable values in separate `useState` calls (such as `winningTeam`, `formattedTime`, `isDoubleTime` or `remainingCardsCount`). Compute them directly from the single match state during render.

## REACT-4. Strict Rules of Hooks and effect cleanup

Follow `eslint-plugin-react-hooks` with complete dependency arrays — never disable `exhaustive-deps` to silence a warning. Every `useEffect` that starts an interval, timeout, audio node or event listener must return a cleanup function.

```javascript
useEffect(() => {
  if (!isRunning) return undefined;
  const id = setInterval(() => onTick(Date.now()), 200);
  return () => clearInterval(id);
}, [isRunning, onTick]);
```

## REACT-5. No `useEffect` for user actions or state derivation

Handle button clicks (Corect, Pas, Tabu, Roll Die) directly in event handlers and reducer actions. Reserve `useEffect` strictly for synchronizing with external browser systems (`localStorage`, timers, document title, PWA lifecycle).

## REACT-6. Stable keys on every list

Use stable domain IDs (`team.id`, `card.id`, `event.id`) for React `key` props. Never use array index as a key for dynamic, reorderable or editable lists (such as teams in setup or round summary events).

## REACT-7. Safe rendering — no raw HTML injection

Never use `dangerouslySetInnerHTML`. Render all card words, taboo words and player-entered team names as normal React text nodes so React escapes them automatically.

## REACT-8. Predictable file structure and naming

- Components live in `src/components/` (reusable) and `src/screens/` (top-level views), named `PascalCase.jsx` with colocated `PascalCase.module.css` when styled.
- Custom hooks live in `src/hooks/`, named `use*.js`.
- Pure game logic lives in `src/engine/`, named `camelCase.js`.

## REACT-9. Pass-and-play card privacy guard

Never render the active Taboo card or prefetch its text into the visible DOM during the handoff screen. The card mounts only after the match phase transitions to `"round"` so passing the phone never leaks the word to the previous team or guessers.

## REACT-10. Keep props shallow and explicit

Pass explicit props rather than spreading arbitrary objects (`{...props}`). Avoid prop drilling deeper than two component levels; prefer component composition or a small React Context only for truly global concerns (such as app settings).
