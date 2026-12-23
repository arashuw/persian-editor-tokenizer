import { describe, it, expect } from "vitest";
import { normalizeDigits } from "./digits";

describe("normalizeDigits", () => {
  it("به‌طور پیش‌فرض ارقام انگلیسی را به فارسی تبدیل می‌کند", () => {
    expect(normalizeDigits("سال 2026 و نسخه 1.5")).toBe("سال ۲۰۲۶ و نسخه ۱.۵");
  });

  it("ارقام عربی (مثل ٤، ٥، ٦) را به فارسی تبدیل می‌کند", () => {
    expect(normalizeDigits("تعداد \u0664\u0665\u0666 عدد")).toBe("تعداد ۴۵۶ عدد");
  });

  it("در حالت en همه‌ی ارقام فارسی و عربی را به انگلیسی تبدیل می‌کند", () => {
    expect(normalizeDigits("کد ۲۰۲۶ و \u0664\u0665\u0666", "en")).toBe("کد 2026 و 456");
  });

  it("متن بدون عدد و متن خالی را دست‌نخورده برمی‌گرداند", () => {
    expect(normalizeDigits("سلام دنیا")).toBe("سلام دنیا");
    expect(normalizeDigits("")).toBe("");
  });
});