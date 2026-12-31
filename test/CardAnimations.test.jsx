import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ActiveRoundScreen from "../src/screens/ActiveRoundScreen.jsx";

const TEAM = { id: "team-1", name: "Echipa 1", color: "rosu", score: 0 };
const CARDS = [
  { id: "c1", word: "Munte", tabooWords: ["a", "b", "c", "d", "e"] },
  { id: "c2", word: "Mare", tabooWords: ["f", "g", "h", "i", "j"] },
  { id: "c3", word: "Carte", tabooWords: ["k", "l", "m", "n", "o"] }
];

describe("3D playing card and directional swipe animations", () => {
  it("sets outgoing swipe direction left (Tabu), up (Pas), and right (Corect) (T2)", async () => {
    const user = userEvent.setup();
    const onOutcome = vi.fn();
    const { container, rerender } = render(
      <ActiveRoundScreen
        team={TEAM}
        teams={[TEAM]}
        card={CARDS[0]}
        durationSeconds={60}
        onOutcome={onOutcome}
        onTimeUp={() => {}}
      />
    );

    await user.click(screen.getByRole("button", { name: "Tabu (-1)" }));
    expect(container.querySelector("[data-swipe-direction='left']")).toBeInTheDocument();

    rerender(
      <ActiveRoundScreen
        team={TEAM}
        teams={[TEAM]}
        card={CARDS[1]}
        durationSeconds={60}
        onOutcome={onOutcome}
        onTimeUp={() => {}}
      />
    );

    await user.click(screen.getByRole("button", { name: "Pas (0)" }));
    expect(container.querySelector("[data-swipe-direction='up']")).toBeInTheDocument();

    rerender(
      <ActiveRoundScreen
        team={TEAM}
        teams={[TEAM]}
        card={CARDS[2]}
        durationSeconds={60}
        onOutcome={onOutcome}
        onTimeUp={() => {}}
      />
    );

    await user.click(screen.getByRole("button", { name: "Corect (+1)" }));
    expect(container.querySelector("[data-swipe-direction='right']")).toBeInTheDocument();
  });

  it("allows rapid consecutive taps without blocking outcomes (T3)", async () => {
    const user = userEvent.setup();
    const onOutcome = vi.fn();
    render(
      <ActiveRoundScreen
        team={TEAM}
        teams={[TEAM]}
        card={CARDS[0]}
        durationSeconds={60}
        onOutcome={onOutcome}
        onTimeUp={() => {}}
      />
    );

    const correctBtn = screen.getByRole("button", { name: "Corect (+1)" });
    await user.click(correctBtn);
    await user.click(correctBtn);

    expect(onOutcome).toHaveBeenCalledTimes(2);
  });

  it("respects prefers-reduced-motion in ActiveRoundScreen.module.css (T4)", () => {
    const css = fs.readFileSync(
      path.resolve("src/screens/ActiveRoundScreen.module.css"),
      "utf8"
    );
    expect(css).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  });
});
