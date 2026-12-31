import { describe, it, expect } from "vitest";
import { createMatch } from "../src/engine/match.js";
import {
  applyCardOutcome,
  completeRoundSummary,
  cycleRoundEventOutcome,
  finishRound,
  getMatchWinners,
  isMatchFinished,
  startRound
} from "../src/engine/round.js";

const SAMPLE_CARDS = [
  { id: "c1", word: "Munte", tabooWords: ["a", "b", "c", "d", "e"] },
  { id: "c2", word: "Mare", tabooWords: ["a", "b", "c", "d", "e"] }
];

function makeMatch(endCondition = { type: "rounds", value: 3 }) {
  return createMatch(
    {
      teams: [
        { id: "team-1", name: "Echipa 1", color: "rosu" },
        { id: "team-2", name: "Echipa 2", color: "albastru" }
      ],
      roundDurationSeconds: 60,
      useRuleDie: true,
      endCondition
    },
    SAMPLE_CARDS,
    { rng: () => 0 }
  );
}

describe("round summary and match-end engine", () => {
  it("cycles event outcomes correct -> pass -> taboo -> correct and recalculates scores (T2)", () => {
    let match = startRound(makeMatch(), SAMPLE_CARDS, { rng: () => 0 });
    match = applyCardOutcome(match, "correct", SAMPLE_CARDS, {
      scoringTeamId: "team-2",
      rng: () => 0
    });
    match = finishRound(match);
    const eventId = match.currentRound.events[0].id;

    expect(match.teams.map((t) => t.score)).toEqual([0, 1]);

    const asPass = cycleRoundEventOutcome(match, eventId);
    expect(asPass.currentRound.events[0].outcome).toBe("pass");
    expect(asPass.teams.map((t) => t.score)).toEqual([0, 0]);

    const asTaboo = cycleRoundEventOutcome(asPass, eventId);
    expect(asTaboo.currentRound.events[0].outcome).toBe("taboo");
    expect(asTaboo.teams.map((t) => t.score)).toEqual([-1, 0]);

    const backToCorrect = cycleRoundEventOutcome(asTaboo, eventId);
    expect(backToCorrect.currentRound.events[0].outcome).toBe("correct");
    expect(backToCorrect.teams.map((t) => t.score)).toEqual([0, 1]);
  });

  it("enforces equal turns for rounds, score, and time end conditions and detects winners/ties (T3)", () => {
    const roundsMatch = {
      ...makeMatch({ type: "rounds", value: 3 }),
      roundNumber: 3,
      activeTeamIndex: 0
    };
    expect(isMatchFinished(roundsMatch)).toBe(false);
    expect(isMatchFinished({ ...roundsMatch, activeTeamIndex: 1 })).toBe(true);

    const scoreMatch = {
      ...makeMatch({ type: "score", value: 15 }),
      activeTeamIndex: 1,
      teams: [
        { id: "team-1", name: "Echipa 1", color: "rosu", score: 15 },
        { id: "team-2", name: "Echipa 2", color: "albastru", score: 10 }
      ]
    };
    expect(isMatchFinished(scoreMatch)).toBe(true);
    expect(completeRoundSummary(scoreMatch).phase).toBe("gameover");

    const timeMatch = {
      ...makeMatch({ type: "time", value: 15 }),
      activeTeamIndex: 1,
      matchElapsedMs: 15 * 60_000
    };
    expect(isMatchFinished(timeMatch)).toBe(true);

    expect(getMatchWinners(scoreMatch.teams)).toMatchObject({
      isTie: false,
      winners: [{ id: "team-1", score: 15 }]
    });

    const tied = getMatchWinners([
      { id: "team-1", name: "A", score: 12 },
      { id: "team-2", name: "B", score: 12 }
    ]);
    expect(tied.isTie).toBe(true);
    expect(tied.winners).toHaveLength(2);
  });
});
