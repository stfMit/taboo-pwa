import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import HomeScreen from "../src/screens/HomeScreen.jsx";

const PNG_MAGIC = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

describe("PWA offline support and update banner", () => {
  it("provides valid local PNG app icons in 192x192 and 512x512 (any + maskable) (T2)", () => {
    const iconFiles = [
      "public/icons/icon-192.png",
      "public/icons/icon-512.png",
      "public/icons/icon-512-maskable.png"
    ];

    for (const relPath of iconFiles) {
      const fullPath = path.resolve(relPath);
      expect(fs.existsSync(fullPath)).toBe(true);
      const header = fs.readFileSync(fullPath).subarray(0, 8);
      expect(header.equals(PNG_MAGIC)).toBe(true);
    }
  });

  it("shows non-disruptive Romanian update banner on HomeScreen only when updateAvailable is true (T3)", async () => {
    const onApplyUpdate = vi.fn();
    const { rerender } = render(
      <HomeScreen
        onStartNewGame={() => {}}
        updateAvailable={false}
        onApplyUpdate={onApplyUpdate}
      />
    );

    expect(screen.queryByRole("status")).not.toBeInTheDocument();

    rerender(
      <HomeScreen
        onStartNewGame={() => {}}
        updateAvailable={true}
        onApplyUpdate={onApplyUpdate}
      />
    );

    expect(screen.getByRole("status")).toHaveTextContent(/Actualizare disponibilă/i);

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Reîncarcă" }));
    expect(onApplyUpdate).toHaveBeenCalledTimes(1);
  });
});
