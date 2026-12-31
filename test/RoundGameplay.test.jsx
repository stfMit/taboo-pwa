import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../src/App.jsx";
import cards from "../src/data/cards.ro.json";
import { loadActiveMatch } from "../src/storage/storage.js";

describe("Core round gameplay flow", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("hides all card words on HandoffScreen and reveals the card on Începe runda (T4)", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Joc nou" }));
    await user.click(screen.getByRole("button", { name: "Începe jocul" }));

    expect(
      screen.getByRole("heading", { level: 1, name: "Urmează: Echipa 1" })
    ).toBeInTheDocument();

    for (const card of cards) {
      expect(screen.queryByText(card.word)).not.toBeInTheDocument();
    }

    await user.click(screen.getByRole("button", { name: "Începe runda" }));

    expect(screen.getByLabelText("Timp rămas")).toHaveTextContent("01:00");
    expect(screen.getByRole("list", { name: "Cuvinte tabu" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Corect (+1)" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pas (0)" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tabu (-1)" })).toBeInTheDocument();
  });

  it("advances cards on Corect, Pas, and Tabu and shows counts when time expires (T5, T6)", () => {
    vi.useFakeTimers();
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "Joc nou" }));
    fireEvent.click(screen.getByRole("button", { name: "30s" }));
    fireEvent.click(screen.getByRole("button", { name: "Începe jocul" }));
    fireEvent.click(screen.getByRole("button", { name: "Începe runda" }));

    const firstWord = screen.getByRole("heading", { level: 1 }).textContent;
    fireEvent.click(screen.getByRole("button", { name: "Corect (+1)" }));
    const secondWord = screen.getByRole("heading", { level: 1 }).textContent;
    expect(secondWord).not.toBe(firstWord);

    fireEvent.click(screen.getByRole("button", { name: "Pas (0)" }));
    fireEvent.click(screen.getByRole("button", { name: "Tabu (-1)" }));

    act(() => {
      vi.advanceTimersByTime(30_200);
    });

    expect(
      screen.getByRole("heading", { level: 1, name: "Timpul a expirat!" })
    ).toBeInTheDocument();
    expect(screen.getByText("Corect: 1")).toBeInTheDocument();
    expect(screen.getByText("Pas: 1")).toBeInTheDocument();
    expect(screen.getByText("Tabu: 1")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Următoarea echipă" }));

    expect(
      screen.getByRole("heading", { level: 1, name: "Urmează: Echipa 2" })
    ).toBeInTheDocument();

    const saved = loadActiveMatch();
    expect(saved.phase).toBe("handoff");
    expect(saved.activeTeamIndex).toBe(1);
    expect(saved.teams[0].score).toBe(0);
  });
});
