import { beforeEach, describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../src/App.jsx";
import { serializeDeckForExport } from "../src/engine/decks.js";
import { shareOrDownloadDeck } from "../src/storage/deckTransfer.js";
import { loadDecks } from "../src/storage/storage.js";

const SAMPLE_DECK = {
  id: "deck-share",
  name: "Vacanță",
  isBase: false,
  cards: [
    { id: "c-1", word: "Plajă", tabooWords: ["Nisip", "Mare", "Soare", "Valuri", "Umbrelă"] }
  ]
};

describe("Deck share and import (T2)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("uses Web Share API when supported, ignores AbortError, and falls back to download (R2)", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    const canShare = vi.fn().mockReturnValue(true);

    expect(await shareOrDownloadDeck(SAMPLE_DECK, { nav: { canShare, share } })).toBe("shared");
    expect(share).toHaveBeenCalledTimes(1);

    const abortErr = new Error("cancelled");
    abortErr.name = "AbortError";
    share.mockRejectedValueOnce(abortErr);
    expect(await shareOrDownloadDeck(SAMPLE_DECK, { nav: { canShare, share } })).toBe("cancelled");

    const createObjectURL = vi.fn().mockReturnValue("blob:mock");
    const revokeObjectURL = vi.fn();
    globalThis.URL.createObjectURL = createObjectURL;
    globalThis.URL.revokeObjectURL = revokeObjectURL;

    expect(await shareOrDownloadDeck(SAMPLE_DECK, { nav: {} })).toBe("downloaded");
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:mock");
  });

  it("imports valid JSON deck files and reports Romanian errors on invalid files in DecksScreen (R3, R4)", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Pachete" }));

    const fileInput = screen.getByLabelText("Fișier pachet JSON");
    const validFile = new File([serializeDeckForExport(SAMPLE_DECK)], "vacanta.taboo.json", {
      type: "application/json"
    });
    validFile.text = async () => serializeDeckForExport(SAMPLE_DECK);

    fireEvent.change(fileInput, { target: { files: [validFile] } });

    await waitFor(() => {
      expect(screen.getByText("Vacanță")).toBeInTheDocument();
    });
    expect(loadDecks([]).map((d) => d.name)).toContain("Vacanță");

    const badFile = new File(["{not-json"], "bad.json", { type: "application/json" });
    badFile.text = async () => "{not-json";

    fireEvent.change(fileInput, { target: { files: [badFile] } });

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/JSON/i);
    });
  });
});
