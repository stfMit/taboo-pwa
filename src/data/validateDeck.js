// TODO(TD-card-deck-and-storage-1): src/data/cards.ro.json currently holds 20 starter cards; expand to the full Romanian card library in in-app-rules-and-full-deck.

export const TABOO_WORDS_PER_CARD = 5;

const normalizeWord = (value) => value.trim().toLocaleLowerCase("ro-RO");

const isNonEmptyString = (value) => typeof value === "string" && value.trim().length > 0;

function validateCard(card, index, seenIds) {
  const errors = [];
  const label = `Card at index ${index}`;

  if (card === null || typeof card !== "object" || Array.isArray(card)) {
    return [`${label} must be an object.`];
  }

  if (!isNonEmptyString(card.id)) {
    errors.push(`${label} has a missing or empty id.`);
  } else {
    const trimmedId = card.id.trim();
    if (seenIds.has(trimmedId)) {
      errors.push(`${label} has duplicate id "${trimmedId}".`);
    } else {
      seenIds.add(trimmedId);
    }
  }

  const hasValidWord = isNonEmptyString(card.word);
  if (!hasValidWord) {
    errors.push(`${label} has a missing or empty word.`);
  }

  if (!Array.isArray(card.tabooWords)) {
    errors.push(`${label} must have a tabooWords array.`);
    return errors;
  }

  if (card.tabooWords.length !== TABOO_WORDS_PER_CARD) {
    errors.push(
      `${label} must have exactly ${TABOO_WORDS_PER_CARD} tabooWords (found ${card.tabooWords.length}).`
    );
  }

  const normalizedWord = hasValidWord ? normalizeWord(card.word) : null;
  const seenTaboo = new Set();

  card.tabooWords.forEach((tabooWord, tabooIndex) => {
    if (!isNonEmptyString(tabooWord)) {
      errors.push(`${label} has a missing or empty tabooWord at index ${tabooIndex}.`);
      return;
    }
    const normalizedTaboo = normalizeWord(tabooWord);
    if (normalizedWord !== null && normalizedTaboo === normalizedWord) {
      errors.push(`${label} tabooWord "${tabooWord}" matches target word "${card.word}".`);
    }
    if (seenTaboo.has(normalizedTaboo)) {
      errors.push(`${label} has duplicate tabooWord "${tabooWord}".`);
    } else {
      seenTaboo.add(normalizedTaboo);
    }
  });

  return errors;
}

export function validateDeck(cards) {
  if (!Array.isArray(cards) || cards.length === 0) {
    return { valid: false, errors: ["Deck must be a non-empty array."] };
  }

  const seenIds = new Set();
  const errors = [];

  cards.forEach((card, index) => {
    errors.push(...validateCard(card, index, seenIds));
  });

  return { valid: errors.length === 0, errors };
}
