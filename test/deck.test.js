import { describe, expect, it } from "vitest";
import starterCards from "../src/data/cards.ro.json";
import { validateDeck } from "../src/data/validateDeck.js";
import { drawNextCard, shuffleDeck } from "../src/engine/deck.js";

const SAMPLE_DECK = [
  { id: "c1", word: "Măr", tabooWords: ["Fruct", "Roșu", "Copac", "Dulce", "Livadă"] },
  { id: "c2", word: "Tren", tabooWords: ["Gară", "Șine", "Vagon", "Bilet", "Călătorie"] },
  { id: "c3", word: "Ceas", tabooWords: ["Timp", "Oră", "Minut", "Mână", "Alarmă"] }
];

describe("cards.ro.json starter deck", () => {
  it("contains valid Romanian cards with unique IDs and 5 distinct taboo words", () => {
    expect(starterCards.length).toBeGreaterThanOrEqual(20);
    const result = validateDeck(starterCards);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });
});

describe("validateDeck", () => {
  it("rejects duplicate IDs, wrong taboo word count, duplicate taboo words, and taboo word matching word with diacritics", () => {
    const invalidDeck = [
      { id: "dup-1", word: "Școală", tabooWords: ["școală", "Elev", "Profesor", "Clasă", "Temă"] },
      { id: "dup-1", word: "Pâine", tabooWords: ["Cuptor", "cuptor", "Făină"] }
    ];

    const result = validateDeck(invalidDeck);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('duplicate id "dup-1"'))).toBe(true);
    expect(result.errors.some((e) => e.includes('matches target word "Școală"'))).toBe(true);
    expect(result.errors.some((e) => e.includes("exactly 5 tabooWords"))).toBe(true);
    expect(result.errors.some((e) => e.includes('duplicate tabooWord "cuptor"'))).toBe(true);
  });

  it("rejects an empty deck or missing required fields", () => {
    expect(validateDeck([]).valid).toBe(false);
    const result = validateDeck([{ id: "", word: " ", tabooWords: ["A", "B", "C", "D", ""] }]);
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThanOrEqual(3);
  });
});

describe("shuffleDeck and drawNextCard", () => {
  it("shuffles deterministically with a fixed rng without mutating the input", () => {
    const original = [...SAMPLE_DECK];
    const first = shuffleDeck(SAMPLE_DECK, () => 0);
    const second = shuffleDeck(SAMPLE_DECK, () => 0);

    expect(first).toEqual(second);
    expect(SAMPLE_DECK).toEqual(original);
  });

  it("draws unused cards without repeating and without mutating inputs", () => {
    const usedIds = ["c1"];
    const result = drawNextCard(SAMPLE_DECK, usedIds, { rng: () => 0 });

    expect(result.recycled).toBe(false);
    expect(result.card.id).not.toBe("c1");
    expect(result.usedIds).toEqual(["c1", result.card.id]);
    expect(usedIds).toEqual(["c1"]);
  });

  it("recycles an exhausted 2+ card deck without repeating lastCardId", () => {
    const allUsed = ["c1", "c2", "c3"];
    const result = drawNextCard(SAMPLE_DECK, allUsed, {
      lastCardId: "c3",
      rng: () => 0.99
    });

    expect(result.recycled).toBe(true);
    expect(result.card.id).not.toBe("c3");
    expect(result.usedIds).toEqual([result.card.id]);
  });

  it("handles a 1-card deck recycle and throws on an empty deck", () => {
    const singleDeck = [SAMPLE_DECK[0]];
    const result = drawNextCard(singleDeck, ["c1"], { lastCardId: "c1", rng: () => 0 });

    expect(result.recycled).toBe(true);
    expect(result.card.id).toBe("c1");
    expect(result.usedIds).toEqual(["c1"]);
    expect(() => drawNextCard([], [])).toThrow("Cannot draw from an empty deck.");
  });
});
