export function normalizeCharacters(text: string): string {
  return text
    .replace(/\u064A/g, "ی") // تبدیل ي عربی به ی فارسی
    .replace(/\u0643/g, "ک"); // تبدیل ك عربی به ک فارسی
}