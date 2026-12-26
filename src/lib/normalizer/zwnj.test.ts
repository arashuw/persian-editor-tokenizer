import { describe, it, expect } from "vitest";
import { normalizeZwnj } from "./zwnj";

describe("normalizeZwnj", () => {
  it("بعد از پیشوندهای «می» و «نمی» نیم‌فاصله می‌گذارد ولی کلمات عادی را خراب نمی‌کند", () => {
    expect(normalizeZwnj("من می روم و او نمی آید")).toBe(
      "من می\u200Cروم و او نمی\u200Cآید"
    );
    expect(normalizeZwnj("حتمی است و رسمی نبود")).toBe("حتمی است و رسمی نبود");
  });

  it("قبل از «ها» و مشتقات آن نیم‌فاصله می‌گذارد ولی کلماتی مثل «هادی» را دستکاری نمی‌کند", () => {
    expect(normalizeZwnj("کتاب ها و درخت های بلند و کار هایشان")).toBe(
      "کتاب\u200Cها و درخت\u200Cهای بلند و کار\u200Cهایشان"
    );
    expect(normalizeZwnj("سلام هادی")).toBe("سلام هادی");
  });

  it("قبل از «تر» و «ترین» نیم‌فاصله می‌گذارد ولی «ترس» را تغییر نمی‌دهد", () => {
    expect(normalizeZwnj("بزرگ تر و سریع ترین راه")).toBe(
      "بزرگ\u200Cتر و سریع\u200Cترین راه"
    );
    expect(normalizeZwnj("او از ترس برگشت")).toBe("او از ترس برگشت");
  });

  it("نیم‌فاصله‌های تکراری و سرگردان را تمیز و «می‌ خواهم» را اصلاح می‌کند", () => {
    expect(normalizeZwnj("می\u200C\u200Cروم و \u200Cکتاب\u200C خوب")).toBe(
      "می\u200Cروم و کتاب خوب"
    );
    expect(normalizeZwnj("می\u200C خواهم")).toBe("می\u200Cخواهم");
  });

  it("respects exception lists for می and تر", () => {
    expect(normalizeZwnj("جام می ناب")).toBe("جام می ناب");
    expect(normalizeZwnj("لباس تر روی بند است")).toBe("لباس تر روی بند است");
    expect(normalizeZwnj("میوه تر و تازه")).toBe("میوه تر و تازه");
    expect(normalizeZwnj("او می رود و کتاب بهتر می خواند")).toBe(
      "او می‌رود و کتاب بهتر می‌خواند"
    );
  });
  it("علائم نگارشی فارسی را حرف حساب نمی‌کند و «می سرخ» را هم استثنا می‌گذارد", () => {
    expect(normalizeZwnj("کتاب ها، دفتر ها؛")).toBe("کتاب\u200Cها، دفتر\u200Cها؛");
    expect(normalizeZwnj("گفت،می روم")).toBe("گفت،می\u200Cروم");
    expect(normalizeZwnj("جام می ناب، و می سرخ")).toBe("جام می ناب، و می سرخ");
    expect(normalizeZwnj("سرد تر و خشک تر")).toBe("سرد\u200Cتر و خشک\u200Cتر");
  });
});