import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import App from "../src/App.jsx";
import cards from "../src/data/cards.ro.json";
import { createMatch } from "../src/engine/match.js";
import {
  applyCardOutcome,
  restartCurrentRound,
  startRound
} from "../src/engine/round.js";
import { loadActiveMatch } from "../src/storage/storage.js";

describe("Active round pause button and menu", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("reverts in-round score changes and returns to handoff for the same team (T2)", () => {
    let match = createMatch(
      {
        teams: [
          { id: "team-1", name: "Echipa 1", color: "rosu" },
          { id: "team-2", name: "Echipa 2", color: "albastru" }
        ],
        roundDurationSeconds: 60,
        useRuleDie: true,
        endCondition: { type: "rounds", value: 3 }
      },
      cards,
      { rng: () => 0 }
    );
    match = startRound(match, cards, { rng: () => 0 });
    match = applyCardOutcome(match, "correct", cards, { rng: () => 0 });
    match = applyCardOutcome(match, "correct", cards, {
      scoringTeamId: "team-2",
      rng: () => 0
    });
    match = applyCardOutcome(match, "taboo", cards, { rng: () => 0 });

    expect(match.teams.map((t) => t.score)).toEqual([0, 1]);

    const restarted = restartCurrentRound(match);
    expect(restarted.phase).toBe("handoff");
    expect(restarted.activeTeamIndex).toBe(0);
    expect(restarted.currentRound).toBeNull();
    expect(restarted.teams.map((t) => t.score)).toEqual([0, 0]);
  });

  it("freezes timer and hides card on Pauză, then resumes from exact remaining time (T3)", () => {
    vi.useFakeTimers();
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "Joc nou" }));
    fireEvent.click(screen.getByRole("button", { name: "30s" }));
    fireEvent.click(screen.getByRole("button", { name: "Începe jocul" }));
    fireEvent.click(screen.getByRole("button", { name: "Începe runda" }));

    const activeWord = screen.getByRole("heading", { level: 1 }).textContent;

    act(() => {
      vi.advanceTimersByTime(5_000);
    });
    expect(screen.getByLabelText("Timp rămas")).toHaveTextContent("00:25");

    fireEvent.click(screen.getByRole("button", { name: "Pauză" }));
    expect(screen.getByRole("dialog", { name: "Joc în pauză" })).toBeInTheDocument();
    expect(screen.queryByText(activeWord)).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(screen.getByLabelText("Timp rămas")).toHaveTextContent("00:25");

    fireEvent.click(screen.getByRole("button", { name: "Continuă runda" }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(activeWord);

    act(() => {
      vi.advanceTimersByTime(2_000);
    });
    expect(screen.getByLabelText("Timp rămas")).toHaveTextContent("00:23");
  });

  it("restarts the current player round to HandoffScreen and exits cleanly to HomeScreen (T4)", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "Joc nou" }));
    fireEvent.click(screen.getByRole("button", { name: "Începe jocul" }));
    fireEvent.click(screen.getByRole("button", { name: "Începe runda" }));
    fireEvent.click(screen.getByRole("button", { name: "Corect (+1)" }));

    fireEvent.click(screen.getByRole("button", { name: "Pauză" }));
    fireEvent.click(screen.getByRole("button", { name: "Reia runda de la început" }));

    expect(
      screen.getByRole("heading", { level: 1, name: "Urmează: Echipa 1" })
    ).toBeInTheDocument();
    expect(loadActiveMatch().teams[0].score).toBe(0);

    fireEvent.click(screen.getByRole("button", { name: "Începe runda" }));
    fireEvent.click(screen.getByRole("button", { name: "Pauză" }));
    fireEvent.click(screen.getByRole("button", { name: "Meniu principal" }));

    expect(screen.getByRole("heading", { level: 1, name: "Taboo" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Continuă jocul" })).toBeInTheDocument();
    expect(loadActiveMatch().phase).toBe("handoff");
  });
});
