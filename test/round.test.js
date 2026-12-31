import { describe, it, expect } from "vitest";
import { createMatch } from "../src/engine/match.js";
import {
  advanceToNextTeam,
  applyCardOutcome,
  finishRound,
  formatTimer,
  startRound,
  summarizeRoundEvents
} from "../src/engine/round.js";

const SAMPLE_CARDS = [
  { id: "c1", word: "Munte", tabooWords: ["a", "b", "c", "d", "e"] },
  { id: "c2", word: "Mare", tabooWords: ["a", "b", "c", "d", "e"] },
  { id: "c3", word: "Carte", tabooWords: ["a", "b", "c", "d", "e"] },
  { id: "c4", word: "Soare", tabooWords: ["a", "b", "c", "d", "e"] }
];

function makeMatch() {
  return createMatch(
    {
      teams: [
        { id: "team-1", name: "Echipa 1", color: "rosu" },
        { id: "team-2", name: "Echipa 2", color: "albastru" }
      ],
      roundDurationSeconds: 60,
      endCondition: { type: "rounds", value: 5 }
    },
    SAMPLE_CARDS,
    { rng: () => 0 }
  );
}

describe("pure round engine", () => {
  it("starts a round, applies correct (+1), pass (0), taboo (-1), finishes, and rotates teams (T2)", () => {
    const initial = makeMatch();
    const started = startRound(initial, SAMPLE_CARDS, { rng: () => 0 });

    expect(started.phase).toBe("round");
    expect(started.currentRound.card).toBeTruthy();
    expect(started.usedCardIds).toHaveLength(1);

    const afterCorrect = applyCardOutcome(started, "correct", SAMPLE_CARDS, { rng: () => 0 });
    expect(afterCorrect.teams[0].score).toBe(1);

    const afterPass = applyCardOutcome(afterCorrect, "pass", SAMPLE_CARDS, { rng: () => 0 });
    expect(afterPass.teams[0].score).toBe(1);

    const afterTaboo = applyCardOutcome(afterPass, "taboo", SAMPLE_CARDS, { rng: () => 0 });
    expect(afterTaboo.teams[0].score).toBe(0);
    expect(afterTaboo.currentRound.events).toHaveLength(3);
    expect(summarizeRoundEvents(afterTaboo.currentRound.events)).toEqual({
      correct: 1,
      pass: 1,
      taboo: 1,
      netPoints: 0
    });

    const finished = finishRound(afterTaboo);
    expect(finished.phase).toBe("summary");
    expect(finished.currentRound.card).toBeNull();

    const team2Turn = advanceToNextTeam(finished);
    expect(team2Turn.phase).toBe("handoff");
    expect(team2Turn.activeTeamIndex).toBe(1);
    expect(team2Turn.roundNumber).toBe(1);

    const nextCycle = advanceToNextTeam(team2Turn);
    expect(nextCycle.activeTeamIndex).toBe(0);
    expect(nextCycle.roundNumber).toBe(2);
  });

  it("ignores outcomes outside round phase and formats MM:SS timer boundaries (T3)", () => {
    const initial = makeMatch();
    expect(applyCardOutcome(initial, "correct", SAMPLE_CARDS)).toBe(initial);

    expect(formatTimer(60_000)).toBe("01:00");
    expect(formatTimer(10_001)).toBe("00:11");
    expect(formatTimer(10_000)).toBe("00:10");
    expect(formatTimer(1)).toBe("00:01");
    expect(formatTimer(0)).toBe("00:00");
    expect(formatTimer(-500)).toBe("00:00");
  });
});
