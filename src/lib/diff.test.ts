import { describe, expect, it } from "vitest";
import { computeTextDiff, type DiffSegment } from "./diff";

function reconstructBefore(segments: DiffSegment[]): string {
  return segments
    .filter((s) => s.kind === "equal" || s.kind === "removed")
    .map((s) => s.value)
    .join("");
}

function reconstructAfter(segments: DiffSegment[]): string {
  return segments
    .filter((s) => s.kind === "equal" || s.kind === "added")
    .map((s) => s.value)
    .join("");
}

describe("computeTextDiff", () => {
  it("handles empty and identical strings", () => {
    expect(computeTextDiff("", "")).toEqual([]);
    expect(computeTextDiff("سلام دنیا", "سلام دنیا")).toEqual([
      { kind: "equal", value: "سلام دنیا" },
    ]);
  });

  it("highlights Persian normalization changes while keeping unchanged words intact", () => {
    const before = "سلام ، اين كتاب ها است.";
    const after = "سلام، این کتاب‌ها است.";
    const segments = computeTextDiff(before, after);

    expect(reconstructBefore(segments)).toBe(before);
    expect(reconstructAfter(segments)).toBe(after);
    expect(segments.some((s) => s.kind === "equal" && s.value.includes("سلام"))).toBe(true);
    expect(segments.some((s) => s.kind === "removed" && s.value.includes("كتاب"))).toBe(true);
    expect(segments.some((s) => s.kind === "added" && s.value.includes("کتاب‌ها"))).toBe(true);
  });

  it("preserves full reconstruction across multiline Persian text", () => {
    const before = "نسخه 2.5 مي تواند\n\nمتن را استاندارد كند.";
    const after = "نسخه ۲.۵ می‌تواند\n\nمتن را استاندارد کند.";
    const segments = computeTextDiff(before, after);

    expect(reconstructBefore(segments)).toBe(before);
    expect(reconstructAfter(segments)).toBe(after);
  });

  it("falls back safely without freezing on very large differing inputs", () => {
    const before = Array.from({ length: 600 }, (_, i) => `قدیمی${i}`).join(" ");
    const after = Array.from({ length: 600 }, (_, i) => `جدید${i}`).join(" ");
    const segments = computeTextDiff(before, after);

    expect(reconstructBefore(segments)).toBe(before);
    expect(reconstructAfter(segments)).toBe(after);
  });
  it("handles long ~400-word texts accurately without collapsing into full replace", () => {
    const middleParagraph = Array.from(
      { length: 40 },
      (_, i) => `این جمله شماره ${i + 1} برای بررسی عملکرد الگوریتم مقایسه متن فارسی است.`
    ).join(" ");

    const before = `سلام دوست عزيز. ${middleParagraph} پایان متن قديمي.`;
    const after = `سلام دوست عزیز. ${middleParagraph} پایان متن قدیمی.`;

    const segments = computeTextDiff(before, after);
    const equalLength = segments
      .filter((s) => s.kind === "equal")
      .reduce((sum, s) => sum + s.value.length, 0);

    expect(equalLength).toBeGreaterThan(middleParagraph.length);
  });
  it("متن بلند تک‌خطی بدون علامت پایان جمله را هم کامل حذف و اضافه نمی‌کند", () => {
    const before = Array.from({ length: 120 }, (_, i) => `كلمه${i} تست ساده`).join(" ");
    const after = Array.from({ length: 120 }, (_, i) => `کلمه${i} تست ساده`).join(" ");
    const segments = computeTextDiff(before, after);

    const equalLength = segments
      .filter((s) => s.kind === "equal")
      .reduce((sum, s) => sum + s.value.length, 0);

    expect(equalLength).toBeGreaterThan(before.length * 0.5);
  });
});