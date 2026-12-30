import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../src/App.jsx";

describe("App shell and Home screen", () => {
  it("renders main landmark, Romanian Home copy with diacritics, Joc nou CTA, and no Reguli button (T2)", () => {
    render(<App />);

    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 1, name: "Taboo" })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/toată masa.*cuvântul fără să rostești/i)
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Joc nou" })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /reguli/i })
    ).not.toBeInTheDocument();
  });

  it("navigates from Home to setup placeholder and back on click (T3)", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Joc nou" }));

    expect(
      screen.getByRole("heading", { level: 1, name: "Pregătire joc" })
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Înapoi" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Înapoi" }));

    expect(
      screen.getByRole("heading", { level: 1, name: "Taboo" })
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Joc nou" })).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Pregătire joc" })
    ).not.toBeInTheDocument();
  });

  it("navigates cleanly between Home and setup placeholder using keyboard focus and Enter (T4)", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.tab();
    const startButton = screen.getByRole("button", { name: "Joc nou" });
    expect(startButton).toHaveFocus();

    await user.keyboard("{Enter}");
    expect(
      screen.getByRole("heading", { level: 1, name: "Pregătire joc" })
    ).toBeInTheDocument();

    await user.tab();
    const backButton = screen.getByRole("button", { name: "Înapoi" });
    expect(backButton).toHaveFocus();

    await user.keyboard("{Enter}");
    expect(
      screen.getByRole("heading", { level: 1, name: "Taboo" })
    ).toBeInTheDocument();
  });
});
