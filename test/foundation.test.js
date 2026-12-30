import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it, expect } from "vitest";

const rootDir = resolve(import.meta.dirname, "..");

describe("foundation tokens and HTML shell (T1)", () => {
  it("defines custom palette, accessible text tokens and all four deck colors in tokens.css", () => {
    const tokensCss = readFileSync(
      resolve(rootDir, "src/styles/tokens.css"),
      "utf8"
    );

    expect(tokensCss).toContain("--color-bg-canvas: #231F44;");
    expect(tokensCss).toContain("--color-accent-primary: #DEAAA5;");
    expect(tokensCss).toContain("--color-accent-secondary: #7870AA;");
    expect(tokensCss).toContain("--color-accent-secondary-strong: #5F578F;");
    expect(tokensCss).toContain("--color-text-primary: #FFFFFF;");
    expect(tokensCss).toContain("--color-text-muted: #E6E2F5;");
    expect(tokensCss).toContain("--color-text-on-accent: #231F44;");

    expect(tokensCss).toContain("--color-deck-rosu: #C62828;");
    expect(tokensCss).toContain("--color-deck-rosu-text: #FFFFFF;");
    expect(tokensCss).toContain("--color-deck-albastru: #1565C0;");
    expect(tokensCss).toContain("--color-deck-albastru-text: #FFFFFF;");
    expect(tokensCss).toContain("--color-deck-verde: #2E7D32;");
    expect(tokensCss).toContain("--color-deck-verde-text: #FFFFFF;");
    expect(tokensCss).toContain("--color-deck-galben: #F4C430;");
    expect(tokensCss).toContain("--color-deck-galben-text: #231F44;");
  });

  it("sets Romanian lang, viewport-fit=cover and theme-color in index.html", () => {
    const indexHtml = readFileSync(resolve(rootDir, "index.html"), "utf8");

    expect(indexHtml).toMatch(/<html\s+lang="ro">/);
    expect(indexHtml).toContain("viewport-fit=cover");
    expect(indexHtml).toContain('name="theme-color" content="#231F44"');
  });
});
