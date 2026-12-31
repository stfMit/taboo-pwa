import { describe, it, expect } from "vitest";
import { createMatch, validateSetupConfig } from "../src/engine/match.js";

const SAMPLE_CARDS = [
  { id: "c1", word: "Munte", tabooWords: ["a", "b", "c", "d", "e"] },
  { id: "c2", word: "Mare", tabooWords: ["a", "b", "c", "d", "e"] },
  { id: "c3", word: "Carte", tabooWords: ["a", "b", "c", "d", "e"] }
];

const VALID_CONFIG = {
  teams: [
    { id: "team-1", name: "  Echipa 1 ", color: "rosu" },
    { id: "team-2", name: "Echipa 2", color: "albastru" }
  ],
  roundDurationSeconds: 60,
  endCondition: { type: "rounds", value: 5 }
};

describe("match setup engine", () => {
  it("creates a deterministic initial MatchState with shuffled deckOrder and zero scores (T2)", () => {
    const match = createMatch(VALID_CONFIG, SAMPLE_CARDS, { rng: () => 0 });

    expect(match).toEqual({
      phase: "handoff",
      teams: [
        { id: "team-1", name: "Echipa 1", color: "rosu", score: 0 },
        { id: "team-2", name: "Echipa 2", color: "albastru", score: 0 }
      ],
      activeTeamIndex: 0,
      roundNumber: 1,
      config: {
        roundDurationSeconds: 60,
        useRuleDie: true,
        selectedDeckIds: ["base"],
        endCondition: { type: "rounds", value: 5 }
      },
      activeDieRule: "standard",
      deckOrder: ["c2", "c3", "c1"],
      usedCardIds: [],
      currentRound: null,
      matchElapsedMs: 0
    });
  });

  it("rejects invalid team counts, blank/duplicate ro-RO names, duplicate colors and invalid presets (T3)", () => {
    expect(
      validateSetupConfig({
        ...VALID_CONFIG,
        teams: [{ id: "t1", name: "Singura", color: "rosu" }]
      }).valid
    ).toBe(false);

    expect(
      validateSetupConfig({
        ...VALID_CONFIG,
        teams: [
          { id: "t1", name: "A", color: "rosu" },
          { id: "t2", name: "B", color: "albastru" },
          { id: "t3", name: "C", color: "verde" },
          { id: "t4", name: "D", color: "galben" },
          { id: "t5", name: "E", color: "rosu" }
        ]
      }).valid
    ).toBe(false);

    expect(
      validateSetupConfig({
        ...VALID_CONFIG,
        teams: [
          { id: "t1", name: "   ", color: "rosu" },
          { id: "t2", name: "Echipa 2", color: "albastru" }
        ]
      }).valid
    ).toBe(false);

    expect(
      validateSetupConfig({
        ...VALID_CONFIG,
        teams: [
          { id: "t1", name: "Șoimii", color: "rosu" },
          { id: "t2", name: "șoimii", color: "albastru" }
        ]
      }).valid
    ).toBe(false);

    expect(
      validateSetupConfig({
        ...VALID_CONFIG,
        teams: [
          { id: "t1", name: "Echipa 1", color: "rosu" },
          { id: "t2", name: "Echipa 2", color: "rosu" }
        ]
      }).valid
    ).toBe(false);

    expect(
      validateSetupConfig({
        ...VALID_CONFIG,
        roundDurationSeconds: 45
      }).valid
    ).toBe(false);

    expect(
      validateSetupConfig({
        ...VALID_CONFIG,
        endCondition: { type: "score", value: 99 }
      }).valid
    ).toBe(false);

    expect(() => createMatch(VALID_CONFIG, [])).toThrow();
  });
});
