import { describe, it, expect } from "vitest";
import { normalizePersianText } from "./index";

describe("normalizePersianText", () => {
  it("در حالت پیش‌فرض هر چهار قانون را به‌صورت هماهنگ روی متن اجرا می‌کند", () => {
    expect(
      normalizePersianText(
        "   سلام ،  كتاب ها مي روند و نسخه 2.5 علي  آماده است.موفق باشي  "
      )
    ).toBe("سلام، کتاب\u200Cها می\u200Cروند و نسخه ۲.۵ علی آماده است. موفق باشی");
  });

  it("نیم‌فاصله‌های سرگردان کنار علائم را طوری پاک می‌کند که فاصله‌ی اضافه جا نماند", () => {
    expect(normalizePersianText("سلام \u200C ، کتاب ها")).toBe(
      "سلام، کتاب\u200Cها"
    );
  });

  it("اجازه می‌دهد ارقام را روی حالت انگلیسی تنظیم کنیم", () => {
    expect(
      normalizePersianText("سال ۲۰۲۶ و علي مي آيد", { digits: "en" })
    ).toBe("سال 2026 و علی می\u200Cآید");
  });

  it("اجازه می‌دهد هر قانون (از جمله نیم‌فاصله) را جداگانه خاموش کنیم", () => {
    expect(normalizePersianText("می روم و کتاب ها", { zwnj: false })).toBe(
      "می روم و کتاب ها"
    );

    expect(
      normalizePersianText("كتاب   2026", { digits: false, spacing: false })
    ).toBe("کتاب   2026");

    expect(
      normalizePersianText("كتاب   2026", { characters: false, digits: false })
    ).toBe("كتاب 2026");
  });



  it("preserves URLs and email addresses during full normalization", () => {
    const input =
      "برای مستندات به https://example.com/api/v2 مراجعه کنید یا به ali2024@gmail.com ایمیل بزنید.";
    const output = normalizePersianText(input, { digits: "fa" });

    expect(output).toContain("https://example.com/api/v2");
    expect(output).toContain("ali2024@gmail.com");
  });
  it("preserves bare domains, www links, and filenames during full normalization", () => {
    const input =
      "به example.com/page2 یا www.example.com/v2 بروید و report2.pdf را ببینید.";
    const output = normalizePersianText(input, { digits: "fa" });

    expect(output).toContain("example.com/page2");
    expect(output).toContain("www.example.com/v2");
    expect(output).toContain("report2.pdf");
  });
}); 