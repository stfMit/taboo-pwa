import { beforeEach, describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../src/App.jsx";
import {
  loadActiveMatch,
  loadSettings,
  saveSettings
} from "../src/storage/storage.js";

describe("Game setup screen and match start flow", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("enforces 2 to 4 teams with unique colors and swaps on color collision (T4)", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Joc nou" }));

    expect(screen.getAllByRole("textbox")).toHaveLength(2);
    expect(screen.queryByRole("button", { name: /^Șterge/i })).not.toBeInTheDocument();

    const addButton = screen.getByRole("button", { name: /\+ Adaugă echipă/i });
    await user.click(addButton);
    await user.click(addButton);

    expect(screen.getAllByRole("textbox")).toHaveLength(4);
    expect(screen.queryByRole("button", { name: /\+ Adaugă echipă/i })).not.toBeInTheDocument();

    // Swap team 1's color from Roșu to Albastru (currently held by team 2).
    const team1Colors = screen.getByRole("group", { name: "Culoare pentru Echipa 1" });
    const team2Colors = screen.getByRole("group", { name: "Culoare pentru Echipa 2" });
    await user.click(within(team1Colors).getByRole("button", { name: "Albastru" }));

    expect(
      within(team1Colors).getByRole("button", { name: "Albastru" })
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      within(team2Colors).getByRole("button", { name: "Roșu" })
    ).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "Șterge Echipa 4" }));
    expect(screen.getAllByRole("textbox")).toHaveLength(3);
  });

  it("initializes round duration from settings and updates duration and end condition presets (T5)", async () => {
    saveSettings({ soundEnabled: true, vibrationEnabled: true, defaultRoundSeconds: 90 });
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Joc nou" }));

    expect(screen.getByRole("button", { name: "90s" })).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "60s" }));
    expect(screen.getByRole("button", { name: "60s" })).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "Scor țintă" }));
    expect(screen.getByRole("button", { name: "25 puncte" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    await user.click(screen.getByRole("button", { name: "40 puncte" }));
    expect(screen.getByRole("button", { name: "40 puncte" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
  });

  it("blocks match start and shows Romanian alert on blank or duplicate team names (T6)", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Joc nou" }));

    const team1Input = screen.getByLabelText("Numele echipei 1");
    await user.clear(team1Input);
    await user.click(screen.getByRole("button", { name: "Începe jocul" }));

    expect(screen.getByRole("alert")).toHaveTextContent(/toate echipele/i);
    expect(loadActiveMatch()).toBeNull();

    await user.type(team1Input, "echipa 2");
    await user.click(screen.getByRole("button", { name: "Începe jocul" }));

    expect(screen.getByRole("alert")).toHaveTextContent(/unice/i);
    expect(loadActiveMatch()).toBeNull();
  });

  it("persists activeMatch and defaultRoundSeconds and renders handoff summary on valid start (T7)", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Joc nou" }));

    const team1Input = screen.getByLabelText("Numele echipei 1");
    await user.clear(team1Input);
    await user.type(team1Input, "Lupii");
    await user.click(screen.getByRole("button", { name: "120s" }));
    await user.click(screen.getByRole("button", { name: "Începe jocul" }));

    expect(
      screen.getByRole("heading", { level: 1, name: "Urmează: Lupii" })
    ).toBeInTheDocument();
    expect(screen.getByText(/Durata rundei: 120s/i)).toBeInTheDocument();

    const savedMatch = loadActiveMatch();
    expect(savedMatch).not.toBeNull();
    expect(savedMatch.phase).toBe("handoff");
    expect(savedMatch.teams[0].name).toBe("Lupii");
    expect(savedMatch.config.roundDurationSeconds).toBe(120);
    expect(loadSettings().defaultRoundSeconds).toBe(120);

    await user.click(screen.getByRole("button", { name: "Înapoi la început" }));
    expect(screen.getByRole("heading", { level: 1, name: "Taboo" })).toBeInTheDocument();
  });

  it("blocks match start when no non-empty deck is selected in SetupScreen (T3, R6)", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Joc nou" }));

    const baseDeckButton = screen.getByRole("button", { name: /Pachet de bază/i });
    expect(baseDeckButton).toHaveAttribute("aria-pressed", "true");

    await user.click(baseDeckButton);
    expect(baseDeckButton).toHaveAttribute("aria-pressed", "false");

    await user.click(screen.getByRole("button", { name: "Începe jocul" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/pachet cu cărți/i);
    expect(loadActiveMatch()).toBeNull();
  });
});
