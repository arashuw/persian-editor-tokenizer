import { describe, it, expect } from "vitest";
import { normalizePersianText } from "./index";

describe("normalizePersianText", () => {
  it("در حالت پیش‌فرض هر سه قانون را به‌صورت هماهنگ روی متن اجرا می‌کند", () => {
    expect(
      normalizePersianText("   سلام ،  كتاب نسخه 2.5 علي  آماده است.موفق باشي  ")
    ).toBe("سلام، کتاب نسخه ۲.۵ علی آماده است. موفق باشی");
  });

  it("اجازه می‌دهد ارقام را روی حالت انگلیسی تنظیم کنیم", () => {
    expect(normalizePersianText("سال ۲۰۲۶ و علي", { digits: "en" })).toBe(
      "سال 2026 و علی"
    );
  });

  it("اجازه می‌دهد هر قانون را به‌صورت جداگانه خاموش کنیم", () => {
    expect(
      normalizePersianText("كتاب   2026", { digits: false, spacing: false })
    ).toBe("کتاب   2026");

    expect(
      normalizePersianText("كتاب   2026", { characters: false, digits: false })
    ).toBe("كتاب 2026");
  });
});