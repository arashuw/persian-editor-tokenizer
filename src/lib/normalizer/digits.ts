export type DigitStyle = "fa" | "en";

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export function normalizeDigits(
  text: string,
  style: DigitStyle = "fa"
): string {
  return text.replace(/[0-9\u0660-\u0669\u06F0-\u06F9]/g, (char) => {
    const code = char.charCodeAt(0);
    let digitValue: number;

    if (code >= 0x06f0) {
      digitValue = code - 0x06f0; // ارقام فارسی (۰ تا ۹)
    } else if (code >= 0x0660) {
      digitValue = code - 0x0660; // ارقام عربی (٠ تا ٩)
    } else {
      digitValue = code - 0x0030; // ارقام انگلیسی (0 تا 9)
    }

    return style === "fa" ? PERSIAN_DIGITS[digitValue] : String(digitValue);
  });
}