export function shuffleDeck(cards, rng = Math.random) {
  const copy = [...cards];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

export function drawNextCard(deck, usedIds = [], { lastCardId = null, rng = Math.random } = {}) {
  if (!Array.isArray(deck) || deck.length === 0) {
    throw new Error("Cannot draw from an empty deck.");
  }

  const usedSet = new Set(usedIds);
  const remaining = deck.filter((card) => !usedSet.has(card.id));

  if (remaining.length > 0) {
    const [card] = shuffleDeck(remaining, rng);
    return {
      card,
      usedIds: [...usedIds, card.id],
      recycled: false
    };
  }

  // Avoid repeating the immediately previous card when recycling a 2+ card deck.
  const candidates =
    deck.length > 1 && lastCardId !== null
      ? deck.filter((card) => card.id !== lastCardId)
      : deck;
  const pool = candidates.length > 0 ? candidates : deck;
  const [card] = shuffleDeck(pool, rng);

  return {
    card,
    usedIds: [card.id],
    recycled: true
  };
}
