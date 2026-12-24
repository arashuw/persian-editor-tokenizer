import { describe, it, expect } from "vitest";
import { analyzeText } from "./index";

describe("analyzeText", () => {
  it("برای متن خالی همه فیلدهای آمار و تخمین توکن را صفر برمی‌گرداند", () => {
    expect(analyzeText("")).toEqual({
      characters: 0,
      charactersNoSpaces: 0,
      words: 0,
      lines: 0,
      paragraphs: 0,
      zwnjCount: 0,
      estimatedTokens: 0,
      persianChars: 0,
      latinChars: 0,
      otherChars: 0,
    });
  });

  it("آمار و تخمین توکن یک متن ترکیبی فارسی و انگلیسی را یکجا برمی‌گرداند", () => {
    expect(analyzeText("سلام دنیا! Hello 2026")).toEqual({
      characters: 21,
      charactersNoSpaces: 18,
      words: 4,
      lines: 1,
      paragraphs: 1,
      zwnjCount: 0,
      estimatedTokens: 7,
      persianChars: 8,
      latinChars: 9,
      otherChars: 4,
    });
  });

  it("متن چندخطی دارای نیم‌فاصله را به‌صورت یکپارچه تحلیل می‌کند", () => {
    expect(analyzeText("من می\u200Cروم\nکتاب\u200Cها")).toEqual({
      characters: 17,
      charactersNoSpaces: 15,
      words: 3,
      lines: 2,
      paragraphs: 1,
      zwnjCount: 2,
      estimatedTokens: 7,
      persianChars: 13,
      latinChars: 0,
      otherChars: 4,
    });
  });
});