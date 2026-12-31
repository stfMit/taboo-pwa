import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../src/App.jsx";
import cards from "../src/data/cards.ro.json";
import { createMatch } from "../src/engine/match.js";
import { loadActiveMatch, saveActiveMatch } from "../src/storage/storage.js";

describe("Round summary, live scoreboard, game over and resume", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("allows tap-to-correct on RoundSummaryScreen and shows live scoreboard on HandoffScreen (T4)", () => {
    vi.useFakeTimers();
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "Joc nou" }));
    fireEvent.click(screen.getByRole("button", { name: "30s" }));
    fireEvent.click(screen.getByRole("button", { name: "Începe jocul" }));

    expect(screen.getByRole("list", { name: "Clasament" })).toHaveTextContent("Echipa 1");

    fireEvent.click(screen.getByRole("button", { name: "Începe runda" }));
    fireEvent.click(screen.getByRole("button", { name: "Corect (+1)" }));

    act(() => {
      vi.advanceTimersByTime(30_200);
    });

    const eventList = screen.getByRole("list", { name: "Cartonașe jucate" });
    const outcomeBtn = within(eventList).getByRole("button");
    expect(outcomeBtn).toHaveTextContent("Corect (+1)");
    expect(screen.getByRole("list", { name: "Clasament" })).toHaveTextContent("1 pct");

    fireEvent.click(outcomeBtn);
    expect(outcomeBtn).toHaveTextContent("Pas (0)");
    expect(screen.getByRole("list", { name: "Clasament" })).toHaveTextContent("0 pct");
  });

  it("transitions to GameOverScreen on final round completion and clears activeMatch (T5)", () => {
    vi.useFakeTimers();
    const nearEndMatch = {
      ...createMatch(
        {
          teams: [
            { id: "team-1", name: "Lupii", color: "rosu" },
            { id: "team-2", name: "Vulturii", color: "albastru" }
          ],
          roundDurationSeconds: 30,
          useRuleDie: false,
          endCondition: { type: "rounds", value: 3 }
        },
        cards,
        { rng: () => 0 }
      ),
      teams: [
        { id: "team-1", name: "Lupii", color: "rosu", score: 5 },
        { id: "team-2", name: "Vulturii", color: "albastru", score: 2 }
      ],
      roundNumber: 3,
      activeTeamIndex: 1
    };
    saveActiveMatch(nearEndMatch);

    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Continuă jocul" }));
    fireEvent.click(screen.getByRole("button", { name: "Începe runda" }));

    act(() => {
      vi.advanceTimersByTime(30_200);
    });

    fireEvent.click(screen.getByRole("button", { name: "Vezi clasamentul final" }));

    expect(
      screen.getByRole("heading", { level: 1, name: "Câștigător: Lupii" })
    ).toBeInTheDocument();
    expect(loadActiveMatch()).toBeNull();
  });

  it("shows Continuă jocul on HomeScreen when a saved match exists and resumes it (T6)", async () => {
    const saved = createMatch(
      {
        teams: [
          { id: "team-1", name: "Roșii", color: "rosu" },
          { id: "team-2", name: "Albaștrii", color: "albastru" }
        ],
        roundDurationSeconds: 60,
        useRuleDie: true,
        endCondition: { type: "rounds", value: 5 }
      },
      cards,
      { rng: () => 0 }
    );
    saveActiveMatch(saved);

    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Continuă jocul" }));

    expect(
      screen.getByRole("heading", { level: 1, name: "Urmează: Roșii" })
    ).toBeInTheDocument();
  });
});
