import { describe, it, expect } from "vitest";
import { DIE_FACES, getDieFace, rollRuleDie } from "../src/engine/die.js";
import { createMatch } from "../src/engine/match.js";
import {
  advanceToNextTeam,
  applyCardOutcome,
  getRoundDurationSeconds,
  setActiveDieRule,
  startRound
} from "../src/engine/round.js";

const SAMPLE_CARDS = [
  { id: "c1", word: "Munte", tabooWords: ["a", "b", "c", "d", "e"] },
  { id: "c2", word: "Mare", tabooWords: ["a", "b", "c", "d", "e"] },
  { id: "c3", word: "Carte", tabooWords: ["a", "b", "c", "d", "e"] }
];

function makeMatch() {
  return createMatch(
    {
      teams: [
        { id: "team-1", name: "Echipa 1", color: "rosu" },
        { id: "team-2", name: "Echipa 2", color: "albastru" },
        { id: "team-3", name: "Echipa 3", color: "verde" }
      ],
      roundDurationSeconds: 60,
      useRuleDie: true,
      endCondition: { type: "rounds", value: 5 }
    },
    SAMPLE_CARDS,
    { rng: () => 0 }
  );
}

describe("rule-changer die engine", () => {
  it("rolls all 5 official die faces deterministically and doubles time on double_time (T2)", () => {
    const rolledIds = [0.0, 0.21, 0.41, 0.61, 0.81].map((v) => rollRuleDie(() => v).id);
    expect(rolledIds).toEqual(DIE_FACES.map((face) => face.id));
    expect(getDieFace("unknown").id).toBe("standard");

    const match = makeMatch();
    expect(getRoundDurationSeconds(match)).toBe(60);

    const doubled = setActiveDieRule(match, "double_time");
    expect(getRoundDurationSeconds(doubled)).toBe(120);
  });

  it("awards +1 to scoringTeamId with no penalty to other teams and resets die on next team (T3)", () => {
    const match = setActiveDieRule(makeMatch(), "both_teams");
    const started = startRound(match, SAMPLE_CARDS, { rng: () => 0 });

    const scored = applyCardOutcome(started, "correct", SAMPLE_CARDS, {
      scoringTeamId: "team-2",
      rng: () => 0
    });

    expect(scored.teams.map((t) => t.score)).toEqual([0, 1, 0]);
    expect(scored.currentRound.events[0].scoringTeamId).toBe("team-2");

    const nextTurn = advanceToNextTeam(scored);
    expect(nextTurn.activeDieRule).toBe("standard");
  });
});
