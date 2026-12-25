import { describe, expect, it } from "vitest";
import {
  DEFAULT_PERSISTED_STATE,
  MAX_PERSISTED_TEXT_LENGTH,
  isTextExceedingStorageLimit,
  parsePersistedState,
  sanitizeStateForStorage,
} from "./storage";

describe("parsePersistedState", () => {
  it("returns default state for null or empty input", () => {
    expect(parsePersistedState(null)).toEqual(DEFAULT_PERSISTED_STATE);
    expect(parsePersistedState("")).toEqual(DEFAULT_PERSISTED_STATE);
  });

  it("returns default state for invalid JSON or non-object payloads", () => {
    expect(parsePersistedState("{broken-json")).toEqual(DEFAULT_PERSISTED_STATE);
    expect(parsePersistedState("[]")).toEqual(DEFAULT_PERSISTED_STATE);
    expect(parsePersistedState('"just-a-string"')).toEqual(
      DEFAULT_PERSISTED_STATE,
    );
  });

  it("parses a valid persisted state payload", () => {
    const valid = {
      theme: "dark" as const,
      text: "سلام دنیا",
      options: {
        characters: false,
        digits: "en" as const,
        zwnj: false,
        spacing: false,
      },
    };

    expect(parsePersistedState(JSON.stringify(valid))).toEqual(valid);
  });

  it("preserves false as a valid digits option", () => {
    const payload = {
      theme: "light" as const,
      text: "123",
      options: {
        characters: true,
        digits: false as const,
        zwnj: true,
        spacing: true,
      },
    };

    expect(parsePersistedState(JSON.stringify(payload))).toEqual(payload);
  });

  it("falls back field-by-field when values are malformed or outdated", () => {
    const partial = {
      theme: "sepia",
      text: 12345,
      options: {
        characters: "yes",
        digits: "ar",
        zwnj: false,
        spacing: null,
      },
    };

    expect(parsePersistedState(JSON.stringify(partial))).toEqual({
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

describe("sanitizeStateForStorage", () => {
  it("keeps text when length is within the storage limit", () => {
    const state = {
      ...DEFAULT_PERSISTED_STATE,
      theme: "dark" as const,
      text: "آ".repeat(MAX_PERSISTED_TEXT_LENGTH),
    };

    expect(isTextExceedingStorageLimit(state.text)).toBe(false);
    expect(sanitizeStateForStorage(state)).toEqual(state);
  });

  it("drops oversized text while preserving theme and options", () => {
    const state = {
      theme: "dark" as const,
      text: "آ".repeat(MAX_PERSISTED_TEXT_LENGTH + 1),
      options: {
        ...DEFAULT_PERSISTED_STATE.options,
        digits: "en" as const,
      },
    };

    expect(isTextExceedingStorageLimit(state.text)).toBe(true);
    expect(sanitizeStateForStorage(state)).toEqual({
      theme: "dark",
      text: "",
      options: state.options,
    });
  });
});