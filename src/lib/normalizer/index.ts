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

// الگوی خطی و ایمن در برابر ReDoS برای تشخیص URL و ایمیل
const PROTECTED_TOKEN_PATTERN =
  /https?:\/\/[^\s<>()[\]{}"'«»]+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;

const TRAILING_PUNCTUATION_PATTERN = /[.,،؛:!?؟]+$/;

const MASK_START = "\uE000";
const MASK_END = "\uE001";
const MASK_RESTORE_PATTERN = /\uE000([\uE010-\uE019]+)\uE001/g;

function encodeMaskIndex(index: number): string {
  return String(index)
    .split("")
    .map((digit) => String.fromCharCode(0xe010 + Number(digit)))
    .join("");
}

function decodeMaskIndex(encoded: string): number {
  let result = 0;
  for (let i = 0; i < encoded.length; i += 1) {
    result = result * 10 + (encoded.charCodeAt(i) - 0xe010);
  }
  return result;
}

function maskProtectedTokens(text: string): {
  maskedText: string;
  tokens: string[];
} {
  const tokens: string[] = [];

  const maskedText = text.replace(PROTECTED_TOKEN_PATTERN, (match) => {
    const trailingMatch = match.match(TRAILING_PUNCTUATION_PATTERN);
    const trailing = trailingMatch ? trailingMatch[0] : "";
    const core = trailing ? match.slice(0, -trailing.length) : match;

    const index = tokens.length;
    tokens.push(core);
    return `${MASK_START}${encodeMaskIndex(index)}${MASK_END}${trailing}`;
  });

  return { maskedText, tokens };
}

function restoreProtectedTokens(text: string, tokens: string[]): string {
  if (tokens.length === 0) {
    return text;
  }

  return text.replace(MASK_RESTORE_PATTERN, (fullMatch, encoded: string) => {
    const index = decodeMaskIndex(encoded);
    return tokens[index] ?? fullMatch;
  });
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

  const { maskedText, tokens } = maskProtectedTokens(text);
  let result = maskedText;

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

  return restoreProtectedTokens(result, tokens);
}

export {
  normalizeCharacters,
  normalizeDigits,
  normalizeZwnj,
  normalizeSpacing,
};
export type { DigitStyle };