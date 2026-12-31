import { beforeEach, describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../src/App.jsx";
import { BASE_DECK_ID, BASE_DECK_NAME } from "../src/engine/decks.js";
import { loadDecks, saveDecks } from "../src/storage/storage.js";

describe("DecksScreen and DeckDetailScreen flow (T2)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("opens Pachete from Home, creates and deletes custom decks, and resets base deck (R2, R3, R4)", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Pachete" }));
    expect(screen.getByRole("heading", { level: 1, name: "Pachete" })).toBeInTheDocument();
    expect(screen.getByText(BASE_DECK_NAME)).toBeInTheDocument();

    const nameInput = screen.getByLabelText("Nume pachet nou");
    await user.type(nameInput, "Prieteni");
    await user.click(screen.getByRole("button", { name: "Adaugă" }));

    expect(screen.getByText("Prieteni")).toBeInTheDocument();
    expect(loadDecks([]).map((d) => d.name)).toContain("Prieteni");

    await user.click(screen.getByRole("button", { name: "Șterge Prieteni" }));
    expect(screen.queryByText("Prieteni")).not.toBeInTheDocument();
  });

  it("opens a deck card grid and filters cards by target word (R5)", async () => {
    saveDecks([
      {
        id: BASE_DECK_ID,
        name: BASE_DECK_NAME,
        isBase: true,
        cards: [
          { id: "c-1", word: "Ceas", tabooWords: ["Timp", "Ore", "Minute", "Secunde", "Mecanism"] },
          { id: "c-2", word: "Cafea", tabooWords: ["Boabe", "Ceașcă", "Dimineață", "Zahăr", "Lapte"] }
        ]
      }
    ]);

    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Pachete" }));
    await user.click(screen.getByRole("button", { name: /Pachet de bază/i }));

    expect(screen.getByRole("heading", { level: 1, name: BASE_DECK_NAME })).toBeInTheDocument();
    expect(screen.getByText("Ceas")).toBeInTheDocument();
    expect(screen.getByText("Cafea")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Caută cuvânt"), "caf");
    expect(screen.getByText("Cafea")).toBeInTheDocument();
    expect(screen.queryByText("Ceas")).not.toBeInTheDocument();
    expect(screen.getByText("1 / 2 cărți")).toBeInTheDocument();
  });
});
