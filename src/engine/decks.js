export const BASE_DECK_ID = "base";
export const BASE_DECK_NAME = "Pachet de bază";

const normalizeRo = (value) => value.trim().toLocaleLowerCase("ro-RO");

function cloneCard(card) {
  return {
    id: card.id,
    word: card.word,
    tabooWords: [...card.tabooWords]
  };
}

export function createBaseDeck(bundledCards) {
  return {
    id: BASE_DECK_ID,
    name: BASE_DECK_NAME,
    isBase: true,
    cards: Array.isArray(bundledCards) ? bundledCards.map(cloneCard) : []
  };
}

export function createCustomDeck(
  decks,
  name,
  idGenerator = () => `deck-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
) {
  const trimmed = typeof name === "string" ? name.trim() : "";
  if (trimmed.length === 0) {
    return { decks, error: "Introdu un nume pentru pachet." };
  }
  const normalized = normalizeRo(trimmed);
  if (decks.some((deck) => normalizeRo(deck.name) === normalized)) {
    return { decks, error: "Există deja un pachet cu acest nume." };
  }
  const nextDeck = {
    id: idGenerator(),
    name: trimmed,
    isBase: false,
    cards: []
  };
  return { decks: [...decks, nextDeck], deck: nextDeck, error: null };
}

export function deleteDeck(decks, deckId) {
  return decks.filter((deck) => deck.isBase || deck.id !== deckId);
}

export function resetBaseDeck(decks, bundledCards) {
  const freshBase = createBaseDeck(bundledCards);
  const hasBase = decks.some((deck) => deck.id === BASE_DECK_ID);
  if (!hasBase) {
    return [freshBase, ...decks];
  }
  return decks.map((deck) => (deck.id === BASE_DECK_ID ? freshBase : deck));
}

export function combineSelectedDeckCards(decks, selectedDeckIds) {
  const idSet = new Set(Array.isArray(selectedDeckIds) ? selectedDeckIds : []);
  const seenWords = new Set();
  const combined = [];

  for (const deck of decks) {
    if (!idSet.has(deck.id)) {
      continue;
    }
    for (const card of deck.cards) {
      const key = normalizeRo(card.word);
      if (seenWords.has(key)) {
        continue;
      }
      seenWords.add(key);
      combined.push(card);
    }
  }

  return combined;
}

export function filterCardsByWord(cards, query) {
  if (!Array.isArray(cards)) {
    return [];
  }
  const trimmed = typeof query === "string" ? query.trim() : "";
  if (trimmed.length === 0) {
    return cards;
  }
  const needle = normalizeRo(trimmed);
  return cards.filter((card) => normalizeRo(card.word).includes(needle));
}
