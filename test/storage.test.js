import { describe, expect, it } from "vitest";
import {
  clearActiveMatch,
  clearSettings,
  DEFAULT_SETTINGS,
  loadActiveMatch,
  loadSettings,
  saveActiveMatch,
  saveSettings,
  STORAGE_KEYS
} from "../src/storage/storage.js";

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    }
  };
}

function createThrowingStorage() {
  return {
    getItem() {
      throw new Error("Storage blocked");
    },
    setItem() {
      throw new Error("Quota exceeded");
    },
    removeItem() {
      throw new Error("Storage blocked");
    }
  };
}

describe("settings storage", () => {
  it("round-trips valid settings and clears back to defaults", () => {
    const storage = createMemoryStorage();
    const custom = {
      soundEnabled: false,
      vibrationEnabled: true,
      defaultRoundSeconds: 90
    };

    expect(saveSettings(custom, storage)).toBe(true);
    expect(loadSettings(storage)).toEqual(custom);

    expect(clearSettings(storage)).toBe(true);
    expect(loadSettings(storage)).toEqual(DEFAULT_SETTINGS);
  });

  it("falls back to DEFAULT_SETTINGS on missing, corrupt JSON, wrong schemaVersion, or blocked storage", () => {
    const storage = createMemoryStorage();
    expect(loadSettings(storage)).toEqual(DEFAULT_SETTINGS);

    storage.setItem(STORAGE_KEYS.settings, "{bad-json");
    expect(loadSettings(storage)).toEqual(DEFAULT_SETTINGS);

    storage.setItem(
      STORAGE_KEYS.settings,
      JSON.stringify({ schemaVersion: 99, soundEnabled: false, vibrationEnabled: false, defaultRoundSeconds: 30 })
    );
    expect(loadSettings(storage)).toEqual(DEFAULT_SETTINGS);

    const blocked = createThrowingStorage();
    expect(saveSettings({ soundEnabled: false }, blocked)).toBe(false);
    expect(loadSettings(blocked)).toEqual(DEFAULT_SETTINGS);
    expect(clearSettings(blocked)).toBe(false);
  });
});

describe("activeMatch storage", () => {
  it("round-trips a versioned match snapshot and keeps settings intact when cleared", () => {
    const storage = createMemoryStorage();
    const settings = { soundEnabled: false, vibrationEnabled: false, defaultRoundSeconds: 45 };
    const match = { phase: "handoff", roundNumber: 2, usedCardIds: ["ro-001"] };

    expect(saveSettings(settings, storage)).toBe(true);
    expect(saveActiveMatch(match, storage)).toBe(true);
    expect(loadActiveMatch(storage)).toEqual(match);

    expect(clearActiveMatch(storage)).toBe(true);
    expect(loadActiveMatch(storage)).toBeNull();
    expect(loadSettings(storage)).toEqual(settings);
  });

  it("returns null on missing, corrupt JSON, wrong schemaVersion, or blocked storage", () => {
    const storage = createMemoryStorage();
    expect(loadActiveMatch(storage)).toBeNull();

    storage.setItem(STORAGE_KEYS.activeMatch, "not-json");
    expect(loadActiveMatch(storage)).toBeNull();

    storage.setItem(
      STORAGE_KEYS.activeMatch,
      JSON.stringify({ schemaVersion: 2, match: { phase: "round" } })
    );
    expect(loadActiveMatch(storage)).toBeNull();

    const blocked = createThrowingStorage();
    expect(saveActiveMatch({ phase: "round" }, blocked)).toBe(false);
    expect(loadActiveMatch(blocked)).toBeNull();
    expect(clearActiveMatch(blocked)).toBe(false);
  });
});
