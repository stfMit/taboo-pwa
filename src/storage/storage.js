import { BASE_DECK_ID, createBaseDeck } from "../engine/decks.js";

export const SCHEMA_VERSION = 1;

export const STORAGE_KEYS = Object.freeze({
  settings: "taboo.v1.settings",
  activeMatch: "taboo.v1.activeMatch",
  decks: "taboo.v1.decks"
});

export const DEFAULT_SETTINGS = Object.freeze({
  soundEnabled: true,
  vibrationEnabled: true,
  defaultRoundSeconds: 60
});

const MIN_ROUND_SECONDS = 15;
const MAX_ROUND_SECONDS = 300;

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function resolveStorage(storage) {
  if (storage !== undefined) {
    return storage;
  }
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

function sanitizeSettings(raw) {
  const source = isPlainObject(raw) ? raw : {};
  const roundSeconds = source.defaultRoundSeconds;
  const isValidRoundSeconds =
    typeof roundSeconds === "number" &&
    Number.isInteger(roundSeconds) &&
    roundSeconds >= MIN_ROUND_SECONDS &&
    roundSeconds <= MAX_ROUND_SECONDS;

  return {
    soundEnabled:
      typeof source.soundEnabled === "boolean"
        ? source.soundEnabled
        : DEFAULT_SETTINGS.soundEnabled,
    vibrationEnabled:
      typeof source.vibrationEnabled === "boolean"
        ? source.vibrationEnabled
        : DEFAULT_SETTINGS.vibrationEnabled,
    defaultRoundSeconds: isValidRoundSeconds
      ? roundSeconds
      : DEFAULT_SETTINGS.defaultRoundSeconds
  };
}

export function loadSettings(storage) {
  const target = resolveStorage(storage);
  if (!target) {
    return { ...DEFAULT_SETTINGS };
  }
  try {
    const raw = target.getItem(STORAGE_KEYS.settings);
    if (!raw) {
      return { ...DEFAULT_SETTINGS };
    }
    const parsed = JSON.parse(raw);
    if (!isPlainObject(parsed) || parsed.schemaVersion !== SCHEMA_VERSION) {
      return { ...DEFAULT_SETTINGS };
    }
    return sanitizeSettings(parsed);
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings, storage) {
  const target = resolveStorage(storage);
  if (!target) {
    return false;
  }
  try {
    const sanitized = sanitizeSettings(settings);
    target.setItem(
      STORAGE_KEYS.settings,
      JSON.stringify({ schemaVersion: SCHEMA_VERSION, ...sanitized })
    );
    return true;
  } catch {
    return false;
  }
}

export function clearSettings(storage) {
  const target = resolveStorage(storage);
  if (!target) {
    return false;
  }
  try {
    target.removeItem(STORAGE_KEYS.settings);
    return true;
  } catch {
    return false;
  }
}

export function loadActiveMatch(storage) {
  const target = resolveStorage(storage);
  if (!target) {
    return null;
  }
  try {
    const raw = target.getItem(STORAGE_KEYS.activeMatch);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    if (
      !isPlainObject(parsed) ||
      parsed.schemaVersion !== SCHEMA_VERSION ||
      !isPlainObject(parsed.match)
    ) {
      return null;
    }
    return parsed.match;
  } catch {
    return null;
  }
}

export function saveActiveMatch(match, storage) {
  const target = resolveStorage(storage);
  if (!target || !isPlainObject(match)) {
    return false;
  }
  try {
    target.setItem(
      STORAGE_KEYS.activeMatch,
      JSON.stringify({ schemaVersion: SCHEMA_VERSION, match })
    );
    return true;
  } catch {
    return false;
  }
}

export function clearActiveMatch(storage) {
  const target = resolveStorage(storage);
  if (!target) {
    return false;
  }
  try {
    target.removeItem(STORAGE_KEYS.activeMatch);
    return true;
  } catch {
    return false;
  }
}

function isValidStoredCard(card) {
  return (
    isPlainObject(card) &&
    typeof card.id === "string" &&
    card.id.trim().length > 0 &&
    typeof card.word === "string" &&
    card.word.trim().length > 0 &&
    Array.isArray(card.tabooWords) &&
    card.tabooWords.every((w) => typeof w === "string")
  );
}

function isValidStoredDeck(deck) {
  return (
    isPlainObject(deck) &&
    typeof deck.id === "string" &&
    deck.id.trim().length > 0 &&
    typeof deck.name === "string" &&
    deck.name.trim().length > 0 &&
    typeof deck.isBase === "boolean" &&
    Array.isArray(deck.cards) &&
    deck.cards.every(isValidStoredCard)
  );
}

export function loadDecks(bundledCards, storage) {
  const fallback = [createBaseDeck(bundledCards)];
  const target = resolveStorage(storage);
  if (!target) {
    return fallback;
  }
  try {
    const raw = target.getItem(STORAGE_KEYS.decks);
    if (!raw) {
      return fallback;
    }
    const parsed = JSON.parse(raw);
    if (
      !isPlainObject(parsed) ||
      parsed.schemaVersion !== SCHEMA_VERSION ||
      !Array.isArray(parsed.decks)
    ) {
      return fallback;
    }
    const validDecks = parsed.decks.filter(isValidStoredDeck);
    return validDecks.some((deck) => deck.id === BASE_DECK_ID)
      ? validDecks
      : fallback;
  } catch {
    return fallback;
  }
}

export function saveDecks(decks, storage) {
  const target = resolveStorage(storage);
  if (!target || !Array.isArray(decks)) {
    return false;
  }
  try {
    target.setItem(
      STORAGE_KEYS.decks,
      JSON.stringify({ schemaVersion: SCHEMA_VERSION, decks })
    );
    return true;
  } catch {
    return false;
  }
}
