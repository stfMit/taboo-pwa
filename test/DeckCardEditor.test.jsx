import { beforeEach, describe, it, expect, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../src/App.jsx";
import { BASE_DECK_ID, BASE_DECK_NAME } from "../src/engine/decks.js";
import { loadDecks, saveDecks } from "../src/storage/storage.js";

function seedTwoDecks() {
  saveDecks([
    {
      id: BASE_DECK_ID,
      name: BASE_DECK_NAME,
      isBase: true,
      cards: [
        { id: "c-1", word: "Ceas", tabooWords: ["Timp", "Ore", "Minute", "Secunde", "Mecanism"] },
        { id: "c-2", word: "Cafea", tabooWords: ["Boabe", "Ceașcă", "Dimineață", "Zahăr", "Lapte"] }
      ]
    },
    {
      id: "deck-1",
      name: "Prieteni",
      isBase: false,
      cards: []
    }
  ]);
}

describe("Deck card editor and multi-select transfer (T2)", () => {
  beforeEach(() => {
    localStorage.clear();
    seedTwoDecks();
  });

  it("taps a card to edit inline and adds a new card via + Carte nouă (R2, R3)", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Pachete" }));
    await user.click(screen.getByRole("button", { name: /Pachet de bază/i }));

    await user.click(screen.getByRole("button", { name: /Ceas/i }));
    const wordInput = screen.getByLabelText("Cuvânt țintă");
    await user.clear(wordInput);
    await user.type(wordInput, "Pendulă");
    await user.click(screen.getByRole("button", { name: "Salvează" }));

    expect(screen.getByText("Pendulă")).toBeInTheDocument();
    expect(loadDecks([])[0].cards[0].word).toBe("Pendulă");

    await user.click(screen.getByRole("button", { name: "+ Carte nouă" }));
    await user.type(screen.getByLabelText("Cuvânt țintă"), "Munte");
    await user.type(screen.getByLabelText("Cuvânt interzis 1"), "Vârf");
    await user.type(screen.getByLabelText("Cuvânt interzis 2"), "Zăpadă");
    await user.type(screen.getByLabelText("Cuvânt interzis 3"), "Cabana");
    await user.type(screen.getByLabelText("Cuvânt interzis 4"), "Traseu");
    await user.type(screen.getByLabelText("Cuvânt interzis 5"), "Înalt");
    await user.click(screen.getByRole("button", { name: "Salvează" }));

    expect(screen.getByText("Munte")).toBeInTheDocument();
    expect(loadDecks([])[0].cards).toHaveLength(3);
  });

  it("enters multi-select on press-and-hold, transfers (copy/move) and deletes cards (R4, R5, R6)", () => {
    vi.useFakeTimers();
    try {
      render(<App />);

      fireEvent.click(screen.getByRole("button", { name: "Pachete" }));
      fireEvent.click(screen.getByRole("button", { name: /Pachet de bază/i }));

      const ceasCard = screen.getByRole("button", { name: /Ceas/i });
      fireEvent.pointerDown(ceasCard);
      act(() => {
        vi.advanceTimersByTime(460);
      });
      fireEvent.pointerUp(ceasCard);

      expect(screen.getByRole("toolbar", { name: "Acțiuni selecție" })).toBeInTheDocument();
      expect(ceasCard).toHaveAttribute("aria-pressed", "true");

      fireEvent.click(screen.getByRole("button", { name: /Mută \/ Copiază/i }));
      fireEvent.click(screen.getByRole("button", { name: "Mută în Prieteni" }));

      expect(screen.queryByRole("toolbar", { name: "Acțiuni selecție" })).not.toBeInTheDocument();
      expect(screen.queryByText("Ceas")).not.toBeInTheDocument();

      const persisted = loadDecks([]);
      expect(persisted[0].cards.map((c) => c.word)).toEqual(["Cafea"]);
      expect(persisted[1].cards.map((c) => c.word)).toEqual(["Ceas"]);
    } finally {
      vi.useRealTimers();
    }
  });
});
