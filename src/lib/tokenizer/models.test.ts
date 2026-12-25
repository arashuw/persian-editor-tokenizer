import { describe, expect, it } from "vitest";
import { estimateTokensByModel } from "./models";

describe("estimateTokensByModel", () => {
  it("returns zero tokens and zero context usage for empty input", () => {
    const results = estimateTokensByModel({
      persianChars: 0,
      latinChars: 0,
      otherChars: 0,
    });

    expect(results).toHaveLength(3);
    for (const item of results) {
      expect(item.estimatedTokens).toBe(0);
      expect(item.contextUsagePercent).toBe(0);
    }
  });

  it("never returns zero tokens for non-empty input", () => {
    const results = estimateTokensByModel({
      persianChars: 1,
      latinChars: 0,
      otherChars: 0,
    });

    for (const item of results) {
      expect(item.estimatedTokens).toBeGreaterThanOrEqual(1);
    }
  });

  it("reflects Persian vocabulary efficiency ordering across models", () => {
    const results = estimateTokensByModel({
      persianChars: 200,
      latinChars: 0,
      otherChars: 20,
    });

    const byId = Object.fromEntries(results.map((r) => [r.id, r]));

    expect(byId["gemini"].estimatedTokens).toBeLessThan(
      byId["gpt-4o"].estimatedTokens,
    );
    expect(byId["gpt-4o"].estimatedTokens).toBeLessThan(
      byId["claude"].estimatedTokens,
    );
  });

  it("caps context usage percentage at 100 for very large inputs", () => {
    const results = estimateTokensByModel({
      persianChars: 5_000_000,
      latinChars: 0,
      otherChars: 0,
    });

    for (const item of results) {
      expect(item.contextUsagePercent).toBe(100);
    }
  });
});