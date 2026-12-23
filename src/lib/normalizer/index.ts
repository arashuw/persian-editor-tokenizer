import { normalizeCharacters } from "./characters";
import { normalizeDigits, type DigitStyle } from "./digits";
import { normalizeSpacing } from "./spacing";

export interface NormalizeOptions {
  characters?: boolean;
  digits?: DigitStyle | false;
  spacing?: boolean;
}

export function normalizePersianText(
  text: string,
  options: NormalizeOptions = {}
): string {
  const { characters = true, digits = "fa", spacing = true } = options;

  let result = text;

  if (characters) {
    result = normalizeCharacters(result);
  }

  if (digits !== false) {
    result = normalizeDigits(result, digits);
  }

  if (spacing) {
    result = normalizeSpacing(result);
  }

  return result;
}

export { normalizeCharacters, normalizeDigits, normalizeSpacing };
export type { DigitStyle };