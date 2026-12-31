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

const defaultCardId = () =>
  `card-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export function validateCardDraft(draft) {
  const word = typeof draft?.word === "string" ? draft.word.trim() : "";
  if (word.length === 0) {
    return "Introdu cuvântul țintă.";
  }
  if (!Array.isArray(draft?.tabooWords) || draft.tabooWords.length !== 5) {
    return "Introdu exact 5 cuvinte interzise.";
  }
  const normalizedWord = normalizeRo(word);
  const seen = new Set();
  for (const raw of draft.tabooWords) {
    const trimmed = typeof raw === "string" ? raw.trim() : "";
    if (trimmed.length === 0) {
      return "Toate cele 5 cuvinte interzise sunt obligatorii.";
    }
    const norm = normalizeRo(trimmed);
    if (norm === normalizedWord) {
      return "Cuvintele interzise nu pot coincide cu cuvântul țintă.";
    }
    if (seen.has(norm)) {
      return "Cuvintele interzise trebuie să fie unice.";
    }
    seen.add(norm);
  }
  return null;
}

export function addCardToDeck(decks, deckId, draft, idGenerator = defaultCardId) {
  const error = validateCardDraft(draft);
  if (error) {
    return { decks, error };
  }
  const nextCard = {
    id: idGenerator(),
    word: draft.word.trim(),
    tabooWords: draft.tabooWords.map((w) => w.trim())
  };
  return {
    decks: decks.map((deck) =>
      deck.id === deckId ? { ...deck, cards: [nextCard, ...deck.cards] } : deck
    ),
    card: nextCard,
    error: null
  };
}

export function updateCardInDeck(decks, deckId, cardId, draft) {
  const error = validateCardDraft(draft);
  if (error) {
    return { decks, error };
  }
  const updated = {
    id: cardId,
    word: draft.word.trim(),
    tabooWords: draft.tabooWords.map((w) => w.trim())
  };
  return {
    decks: decks.map((deck) =>
      deck.id === deckId
        ? {
            ...deck,
            cards: deck.cards.map((card) => (card.id === cardId ? updated : card))
          }
        : deck
    ),
    error: null
  };
}

export function removeCardsFromDeck(decks, deckId, cardIds) {
  const idSet = new Set(Array.isArray(cardIds) ? cardIds : []);
  if (idSet.size === 0) {
    return decks;
  }
  return decks.map((deck) =>
    deck.id === deckId
      ? { ...deck, cards: deck.cards.filter((card) => !idSet.has(card.id)) }
      : deck
  );
}

export function copyCardsToDeck(
  decks,
  sourceDeckId,
  targetDeckId,
  cardIds,
  idGenerator = defaultCardId
) {
  if (sourceDeckId === targetDeckId) {
    return decks;
  }
  const idSet = new Set(Array.isArray(cardIds) ? cardIds : []);
  const source = decks.find((deck) => deck.id === sourceDeckId);
  if (!source || idSet.size === 0) {
    return decks;
  }
  const copies = source.cards
    .filter((card) => idSet.has(card.id))
    .map((card) => ({
      id: idGenerator(),
      word: card.word,
      tabooWords: [...card.tabooWords]
    }));
  if (copies.length === 0) {
    return decks;
  }
  return decks.map((deck) =>
    deck.id === targetDeckId
      ? { ...deck, cards: [...copies, ...deck.cards] }
      : deck
  );
}

export function moveCardsToDeck(
  decks,
  sourceDeckId,
  targetDeckId,
  cardIds,
  idGenerator = defaultCardId
) {
  if (sourceDeckId === targetDeckId) {
    return decks;
  }
  const copied = copyCardsToDeck(
    decks,
    sourceDeckId,
    targetDeckId,
    cardIds,
    idGenerator
  );
  return removeCardsFromDeck(copied, sourceDeckId, cardIds);
}
