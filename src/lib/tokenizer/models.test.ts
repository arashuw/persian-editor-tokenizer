import { describe, expect, it } from "vitest";
import { estimateTokensByModel } from "./models";

describe("estimateTokensByModel", () => {
  it("returns zero tokens and zero context usage for empty input", () => {
    const results = estimateTokensByModel("");

    expect(results).toHaveLength(2);
    for (const item of results) {
      expect(item.estimatedTokens).toBe(0);
      expect(item.contextUsagePercent).toBe(0);
    }
  });

  it("never returns zero tokens for non-empty input", () => {
    const results = estimateTokensByModel("س");

    for (const item of results) {
      expect(item.estimatedTokens).toBeGreaterThanOrEqual(1);
    }
  });

  it("shows o200k_base (GPT-4o / o3) is more token-efficient for Persian than cl100k_base (GPT-4 Turbo)", () => {
    const persianSample =
      "هوش مصنوعی و پردازش زبان طبیعی فارسی در مدل‌های زبانی بزرگ پیشرفت چشمگیری داشته است.";
    const results = estimateTokensByModel(persianSample);

    const gpt4o = results.find((m) => m.id === "gpt-4o");
    const gpt4Turbo = results.find((m) => m.id === "gpt-4-turbo");

    expect(gpt4o).toBeDefined();
    expect(gpt4Turbo).toBeDefined();
    expect(gpt4o!.estimatedTokens).toBeLessThan(gpt4Turbo!.estimatedTokens);
  });

  it("calculates valid context usage percentages bounded between 0 and 100", () => {
    const results = estimateTokensByModel("سلام دنیا ".repeat(50));

    for (const item of results) {
      expect(item.contextUsagePercent).toBeGreaterThan(0);
      expect(item.contextUsagePercent).toBeLessThanOrEqual(100);
    }
  });
});