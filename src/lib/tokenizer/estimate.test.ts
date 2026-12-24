import { describe, it, expect } from "vitest";
import { estimateTokens } from "./estimate";

describe("estimateTokens", () => {
  it("برای متن خالی همه مقادیر را صفر برمی‌گرداند", () => {
    expect(estimateTokens("")).toEqual({
      estimatedTokens: 0,
      persianChars: 0,
      latinChars: 0,
      otherChars: 0,
    });
  });

  it("برای متن فارسیِ هم‌طول با انگلیسی، توکن بیشتری تخمین می‌زند", () => {
    const english = estimateTokens("Hello world"); // ۱۱ کاراکتر
    const persian = estimateTokens("سلام دوستان"); // ۱۱ کاراکتر

    expect(english.estimatedTokens).toBe(3);
    expect(persian.estimatedTokens).toBe(5);
    expect(persian.estimatedTokens).toBeGreaterThan(english.estimatedTokens);
  });

  it("متن ترکیبی فارسی، انگلیسی و ایموجی را درست تفکیک و تخمین می‌زند", () => {
    expect(estimateTokens("سلام Hello 😀")).toEqual({
      estimatedTokens: 5,
      persianChars: 4,
      latinChars: 5,
      otherChars: 3,
    });
  });

  it("برای متن‌های بسیار کوتاه و غیرخالی حداقل ۱ توکن برمی‌گرداند", () => {
    expect(estimateTokens("a").estimatedTokens).toBe(1);
    expect(estimateTokens(" ").estimatedTokens).toBe(1);
  });

  it("نیم‌فاصله را در محاسبه لحاظ می‌کند و آن را جزو حروف لاتین یا فارسی نمی‌شمارد", () => {
    expect(estimateTokens("می\u200Cروم")).toEqual({
      estimatedTokens: 3,
      persianChars: 5,
      latinChars: 0,
      otherChars: 1,
    });
  });
});