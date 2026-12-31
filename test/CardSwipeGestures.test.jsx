import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ActiveRoundScreen from "../src/screens/ActiveRoundScreen.jsx";

const TEAM_1 = { id: "team-1", name: "Echipa 1", color: "rosu", score: 0 };
const TEAM_2 = { id: "team-2", name: "Echipa 2", color: "albastru", score: 0 };
const CARD = { id: "c1", word: "Munte", tabooWords: ["a", "b", "c", "d", "e"] };

function swipeElement(element, startX, startY, endX, endY) {
  fireEvent.pointerDown(element, { pointerId: 1, clientX: startX, clientY: startY });
  fireEvent.pointerMove(element, { pointerId: 1, clientX: endX, clientY: endY });
  fireEvent.pointerUp(element, { pointerId: 1, clientX: endX, clientY: endY });
}

describe("Direct card touch/pointer swipe gestures", () => {
  it("triggers taboo (left), pass (up), and correct (right) when swiped past threshold (T2)", () => {
    const onOutcome = vi.fn();
    render(
      <ActiveRoundScreen
        team={TEAM_1}
        teams={[TEAM_1, TEAM_2]}
        card={CARD}
        durationSeconds={60}
        onOutcome={onOutcome}
        onTimeUp={() => {}}
      />
    );

    const cardEl = screen.getByRole("article");

    swipeElement(cardEl, 200, 300, 90, 305);
    expect(onOutcome).toHaveBeenLastCalledWith("taboo", null);

    swipeElement(cardEl, 200, 300, 205, 200);
    expect(onOutcome).toHaveBeenLastCalledWith("pass", null);

    swipeElement(cardEl, 200, 300, 310, 295);
    expect(onOutcome).toHaveBeenLastCalledWith("correct", null);
  });

  it("snaps back without calling onOutcome when drag is below threshold (T3)", () => {
    const onOutcome = vi.fn();
    render(
      <ActiveRoundScreen
        team={TEAM_1}
        teams={[TEAM_1, TEAM_2]}
        card={CARD}
        durationSeconds={60}
        onOutcome={onOutcome}
        onTimeUp={() => {}}
      />
    );

    const cardEl = screen.getByRole("article");
    swipeElement(cardEl, 200, 300, 235, 290);

    expect(onOutcome).not.toHaveBeenCalled();
  });

  it("blocks right swipe on both_teams while still allowing left swipe for taboo (T4)", () => {
    const onOutcome = vi.fn();
    render(
      <ActiveRoundScreen
        team={TEAM_1}
        teams={[TEAM_1, TEAM_2]}
        card={CARD}
        durationSeconds={60}
        activeDieRule="both_teams"
        onOutcome={onOutcome}
        onTimeUp={() => {}}
      />
    );

    const cardEl = screen.getByRole("article");

    swipeElement(cardEl, 200, 300, 320, 300);
    expect(onOutcome).not.toHaveBeenCalled();

    swipeElement(cardEl, 200, 300, 80, 300);
    expect(onOutcome).toHaveBeenCalledWith("taboo", null);
  });
});
