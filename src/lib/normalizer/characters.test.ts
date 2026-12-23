import { describe, it, expect } from "vitest";
import { normalizeCharacters } from "./characters";

describe("normalizeCharacters", () => {
  it("حروف ي و ك عربی را به ی و ک فارسی تبدیل می‌کند", () => {
    expect(normalizeCharacters("كتاب و علي")).toBe("کتاب و علی");
  });

  it("متنی که از قبل فارسی استاندارد است را تغییر نمی‌دهد", () => {
    expect(normalizeCharacters("کتاب و علی")).toBe("کتاب و علی");
  });

  it("با متن خالی بدون خطا کار می‌کند", () => {
    expect(normalizeCharacters("")).toBe("");
  });
});