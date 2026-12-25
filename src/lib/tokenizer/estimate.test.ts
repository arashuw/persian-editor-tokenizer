import { describe, expect, it } from "vitest";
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

it("برای متن فارسیِ هم‌طول با انگلیسی، توکن بیشتری می‌شمارد", () => {
    const english = estimateTokens("Natural language processing"); // ۲۷ کاراکتر
    const persian = estimateTokens("پردازش زبان طبیعی فارسی است"); // ۲۷ کاراکتر

    expect(persian.estimatedTokens).toBeGreaterThan(english.estimatedTokens);
  });

  it("متن ترکیبی فارسی، انگلیسی و ایموجی را درست تفکیک و شمارش می‌کند", () => {
    expect(estimateTokens("سلام Hello 😀")).toEqual({
      estimatedTokens: 3,
      persianChars: 4,
      latinChars: 5,
      otherChars: 3,
    });
  });

  it("برای متن‌های بسیار کوتاه و غیرخالی حداقل ۱ توکن برمی‌گرداند", () => {
    expect(estimateTokens("ا").estimatedTokens).toBeGreaterThanOrEqual(1);
  });

  it("نیم‌فاصله را در محاسبه لحاظ می‌کند و آن را جزو حروف لاتین یا فارسی نمی‌شمارد", () => {
    const result = estimateTokens("می\u200Cروم");

    expect(result.persianChars).toBe(5);
    expect(result.latinChars).toBe(0);
    expect(result.otherChars).toBe(1);
    expect(result.estimatedTokens).toBeGreaterThanOrEqual(1);
  });
});