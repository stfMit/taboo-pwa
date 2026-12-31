import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { playTabooSound } from "../src/audio/tabooSound.js";
import ActiveRoundScreen from "../src/screens/ActiveRoundScreen.jsx";

const TEAM = { id: "team-1", name: "Echipa 1", color: "rosu", score: 0 };
const CARD = { id: "c1", word: "Munte", tabooWords: ["a", "b", "c", "d", "e"] };

describe("Tabu rubber chicken sound", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("bundles public/sounds/taboo-buzzer.wav with a valid RIFF header (T2)", () => {
    const filePath = path.resolve("public/sounds/taboo-buzzer.wav");
    expect(fs.existsSync(filePath)).toBe(true);
    const header = fs.readFileSync(filePath).subarray(0, 4).toString("ascii");
    expect(header).toBe("RIFF");
  });

  it("plays the sound and degrades silently on rejection or missing Audio (T3)", () => {
    const playSpy = vi.fn(() => Promise.reject(new Error("blocked")));
    class FakeAudio {
      constructor(src) {
        this.src = src;
        this.currentTime = 5;
        this.play = playSpy;
      }
    }

    expect(() => playTabooSound(FakeAudio)).not.toThrow();
    expect(playSpy).toHaveBeenCalledTimes(1);
    expect(() => playTabooSound(null)).not.toThrow();
  });

  it("triggers the sound only when Tabu (-1) is pressed (T4)", async () => {
    const playSpy = vi.fn(() => Promise.resolve());
    class FakeAudio {
      constructor(src) {
        this.src = src;
        this.currentTime = 0;
        this.play = playSpy;
      }
    }
    vi.stubGlobal("Audio", FakeAudio);

    const user = userEvent.setup();
    render(
      <ActiveRoundScreen
        team={TEAM}
        teams={[TEAM]}
        card={CARD}
        durationSeconds={60}
        onOutcome={() => {}}
        onTimeUp={() => {}}
      />
    );

    await user.click(screen.getByRole("button", { name: "Corect (+1)" }));
    await user.click(screen.getByRole("button", { name: "Pas (0)" }));
    expect(playSpy).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Tabu (-1)" }));
    expect(playSpy).toHaveBeenCalledTimes(1);

    vi.unstubAllGlobals();
  });
});
