import { describe, expect, it } from "vitest";
import { DEFAULT_PERSISTED_STATE, parsePersistedState } from "./storage";

describe("parsePersistedState", () => {
  it("returns default state when raw value is null or empty", () => {
    expect(parsePersistedState(null)).toEqual(DEFAULT_PERSISTED_STATE);
    expect(parsePersistedState("")).toEqual(DEFAULT_PERSISTED_STATE);
  });

  it("returns default state for malformed JSON or non-object payloads", () => {
    expect(parsePersistedState("{invalid")).toEqual(DEFAULT_PERSISTED_STATE);
    expect(parsePersistedState("123")).toEqual(DEFAULT_PERSISTED_STATE);
    expect(parsePersistedState("[]")).toEqual(DEFAULT_PERSISTED_STATE);
    expect(parsePersistedState("null")).toEqual(DEFAULT_PERSISTED_STATE);
  });

  it("parses a valid persisted state accurately", () => {
    const raw = JSON.stringify({
      theme: "dark",
      text: "سلام دنیا",
      options: {
        characters: false,
        digits: "en",
        zwnj: false,
        spacing: true,
      },
    });

    expect(parsePersistedState(raw)).toEqual({
      theme: "dark",
      text: "سلام دنیا",
      options: {
        characters: false,
        digits: "en",
        zwnj: false,
        spacing: true,
      },
    });
  });

  it("supports digits set to false", () => {
    const raw = JSON.stringify({
      options: { digits: false },
    });

    expect(parsePersistedState(raw).options.digits).toBe(false);
  });

  it("falls back field-by-field when individual fields are invalid", () => {
    const raw = JSON.stringify({
      theme: "blue",
      text: 42,
      options: {
        characters: "yes",
        digits: "ar",
        zwnj: false,
        spacing: null,
      },
    });

    expect(parsePersistedState(raw)).toEqual({
      theme: "light",
      text: "",
      options: {
        characters: true,
        digits: "fa",
        zwnj: false,
        spacing: true,
      },
    });
  });
});