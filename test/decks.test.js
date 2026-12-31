import { beforeEach, describe, it, expect } from "vitest";
import {
  BASE_DECK_ID,
  BASE_DECK_NAME,
  combineSelectedDeckCards,
  createBaseDeck,
  createCustomDeck,
  deleteDeck,
  filterCardsByWord,
  resetBaseDeck
} from "../src/engine/decks.js";
import { createMatch } from "../src/engine/match.js";
import {
  STORAGE_KEYS,
  loadDecks,
  saveDecks
} from "../src/storage/storage.js";

const SAMPLE_CARDS = [
  { id: "c-1", word: "Ceas", tabooWords: ["Timp", "Ore", "Minute", "Secunde", "Mecanism"] },
  { id: "c-2", word: "Școală", tabooWords: ["Clasă", "Elevi", "Profesori", "Lecție", "Pauză"] }
];

describe("Deck library engine and storage (T1)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("loads base deck fallback on empty or corrupted storage and round-trips saved decks (R1)", () => {
    const initial = loadDecks(SAMPLE_CARDS);
    expect(initial).toHaveLength(1);
    expect(initial[0]).toMatchObject({
      id: BASE_DECK_ID,
      name: BASE_DECK_NAME,
      isBase: true
    });
    expect(initial[0].cards).toHaveLength(2);

    localStorage.setItem(STORAGE_KEYS.decks, "{broken-json");
    expect(loadDecks(SAMPLE_CARDS)[0].cards).toHaveLength(2);

    const created = createCustomDeck(initial, "Prieteni", () => "deck-1");
    expect(saveDecks(created.decks)).toBe(true);
    const reloaded = loadDecks(SAMPLE_CARDS);
    expect(reloaded.map((d) => d.name)).toEqual([BASE_DECK_NAME, "Prieteni"]);
  });

  it("validates custom deck names, protects base deck from deletion, and resets base deck (R3, R4)", () => {
    const base = [createBaseDeck(SAMPLE_CARDS)];

    expect(createCustomDeck(base, "   ").error).toMatch(/nume/i);

    const first = createCustomDeck(base, "Petrecere", () => "deck-1");
    expect(first.error).toBeNull();
    expect(createCustomDeck(first.decks, "petrecere").error).toMatch(/există/i);

    expect(deleteDeck(first.decks, BASE_DECK_ID)).toHaveLength(2);
    expect(deleteDeck(first.decks, "deck-1")).toHaveLength(1);

    const modified = first.decks.map((d) =>
      d.id === BASE_DECK_ID ? { ...d, cards: [] } : d
    );
    const reset = resetBaseDeck(modified, SAMPLE_CARDS);
    expect(reset.find((d) => d.id === BASE_DECK_ID).cards).toHaveLength(2);
  });

  it("combines selected decks with ro-RO target-word deduplication and filters cards (R5, R7)", () => {
    const decks = [
      createBaseDeck(SAMPLE_CARDS),
      {
        id: "deck-1",
        name: "Extra",
        isBase: false,
        cards: [
          { id: "c-dup", word: "  ceas ", tabooWords: ["A", "B", "C", "D", "E"] },
          { id: "c-3", word: "Cafea", tabooWords: ["Boabe", "Ceașcă", "Dimineață", "Zahăr", "Lapte"] }
        ]
      }
    ];

    const combined = combineSelectedDeckCards(decks, [BASE_DECK_ID, "deck-1"]);
    expect(combined.map((c) => c.word)).toEqual(["Ceas", "Școală", "Cafea"]);

    expect(filterCardsByWord(combined, "șco").map((c) => c.word)).toEqual(["Școală"]);
    expect(filterCardsByWord(combined, "")).toHaveLength(3);

    const match = createMatch(
      {
        teams: [
          { name: "Echipa 1", color: "rosu" },
          { name: "Echipa 2", color: "albastru" }
        ],
        roundDurationSeconds: 60,
        endCondition: { type: "rounds", value: 3 },
        selectedDeckIds: [BASE_DECK_ID, "deck-1"]
      },
      combined
    );
    expect(match.config.selectedDeckIds).toEqual([BASE_DECK_ID, "deck-1"]);
  });
});
