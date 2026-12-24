import { normalizeCharacters } from "./characters";
import { normalizeDigits, type DigitStyle } from "./digits";
import { normalizeZwnj } from "./zwnj";
import { normalizeSpacing } from "./spacing";

export interface NormalizeOptions {
  characters?: boolean;
  digits?: DigitStyle | false;
  zwnj?: boolean;
  spacing?: boolean;
}

export function normalizePersianText(
  text: string,
  options: NormalizeOptions = {}
): string {
  const {
    characters = true,
    digits = "fa",
    zwnj = true,
    spacing = true,
  } = options;

  let result = text;

  if (characters) {
    result = normalizeCharacters(result);
  }

  if (digits !== false) {
    result = normalizeDigits(result, digits);
  }

  if (zwnj) {
    result = normalizeZwnj(result);
  }

  if (spacing) {
    result = normalizeSpacing(result);
  }

  return result;
}

export {
  normalizeCharacters,
  normalizeDigits,
  normalizeZwnj,
  normalizeSpacing,
};
export type { DigitStyle };