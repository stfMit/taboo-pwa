import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../src/App.jsx";
import cards from "../src/data/cards.ro.json";
import { loadActiveMatch } from "../src/storage/storage.js";

describe("Rule-changer die UI flow", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("hides die UI when disabled in SetupScreen and rolls without leaking cards when enabled (T4)", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Joc nou" }));
    await user.click(screen.getByRole("button", { name: "Dezactivat" }));
    await user.click(screen.getByRole("button", { name: "Începe jocul" }));

    expect(
      screen.queryByRole("button", { name: "Aruncă zarul" })
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Înapoi la început" }));
    await user.click(screen.getByRole("button", { name: "Joc nou" }));
    await user.click(screen.getByRole("button", { name: "Începe jocul" }));

    vi.spyOn(Math, "random").mockReturnValue(0.25); // index 1 -> "statue"
    await user.click(screen.getByRole("button", { name: "Aruncă zarul" }));

    expect(screen.getByText(/Zar: Statuie/i)).toBeInTheDocument();
    for (const card of cards) {
      expect(screen.queryByText(card.word)).not.toBeInTheDocument();
    }
  });

  it("doubles timer duration and shows active-rule banner on Timp dublu (T5)", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Joc nou" }));
    await user.click(screen.getByRole("button", { name: "30s" }));
    await user.click(screen.getByRole("button", { name: "Începe jocul" }));

    vi.spyOn(Math, "random").mockReturnValue(0.85); // index 4 -> "double_time"
    await user.click(screen.getByRole("button", { name: "Aruncă zarul" }));
    expect(screen.getByText(/Durata rundei: 60s/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Începe runda" }));

    expect(screen.getByLabelText("Timp rămas")).toHaveTextContent("01:00");
    expect(screen.getByRole("status")).toHaveTextContent(/Timp dublu/i);
  });

  it("renders one +1 button per team on Ambele echipe and awards +1 without deducting other teams (T6)", () => {
    vi.useFakeTimers();
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "Joc nou" }));
    fireEvent.click(screen.getByRole("button", { name: "30s" }));
    fireEvent.click(screen.getByRole("button", { name: /\+ Adaugă echipă/i }));
    fireEvent.click(screen.getByRole("button", { name: "Începe jocul" }));

    vi.spyOn(Math, "random").mockReturnValue(0.45); // index 2 -> "both_teams"
    fireEvent.click(screen.getByRole("button", { name: "Aruncă zarul" }));
    fireEvent.click(screen.getByRole("button", { name: "Începe runda" }));

    expect(screen.getByRole("button", { name: "Echipa 1 (+1)" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Echipa 2 (+1)" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Echipa 3 (+1)" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Echipa 2 (+1)" }));

    act(() => {
      vi.advanceTimersByTime(30_200);
    });

    fireEvent.click(screen.getByRole("button", { name: "Următoarea echipă" }));

    const saved = loadActiveMatch();
    expect(saved.teams.map((t) => t.score)).toEqual([0, 1, 0]);
    expect(saved.activeDieRule).toBe("standard");
  });
});
