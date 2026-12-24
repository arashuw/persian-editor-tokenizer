import { describe, it, expect } from "vitest";
import { getTextStats } from "./stats";

describe("getTextStats", () => {
  it("برای متن خالی همه‌ی آمارها را صفر برمی‌گرداند", () => {
    expect(getTextStats("")).toEqual({
      characters: 0,
      charactersNoSpaces: 0,
      words: 0,
      lines: 0,
      paragraphs: 0,
      zwnjCount: 0,
    });
  });

  it("کلمات دارای نیم‌فاصله را یک کلمه می‌شمارد و آمار متن فارسی را دقیق می‌دهد", () => {
    expect(getTextStats("من می\u200Cروم و کتاب\u200Cها را می\u200Cخوانم")).toEqual({
      characters: 31,
      charactersNoSpaces: 26,
      words: 6,
      lines: 1,
      paragraphs: 1,
      zwnjCount: 3,
    });
  });

  it("علائم نگارشی جداافتاده و نیم‌فاصله‌ی سرگردان را به اشتباه کلمه نمی‌شمارد", () => {
    const stats = getTextStats("سلام ، خوبی ؟ \u200C !");
    expect(stats.words).toBe(2);
    expect(stats.zwnjCount).toBe(1);
  });

  it("خطوط و پاراگراف‌ها را حتی با پایان خط ویندوز درست تفکیک می‌کند", () => {
    const stats = getTextStats("خط اول\r\nادامه پاراگراف اول\n\nپاراگراف دوم");
    expect(stats.lines).toBe(4);
    expect(stats.paragraphs).toBe(2);
    expect(stats.words).toBe(7);
  });

  it("متنی که فقط فاصله و خط خالی دارد را بدون کلمه و بدون پاراگراف می‌شمارد", () => {
    const stats = getTextStats("   \n  ");
    expect(stats.words).toBe(0);
    expect(stats.paragraphs).toBe(0);
    expect(stats.charactersNoSpaces).toBe(0);
    expect(stats.lines).toBe(2);
  });
});