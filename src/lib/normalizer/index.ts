import { normalizeCharacters } from "./characters";
import { normalizeDigits, type DigitStyle } from "./digits";
import { normalizeSpacing } from "./spacing";
import { normalizeZwnj } from "./zwnj";

export type { DigitStyle };

export interface NormalizeOptions {
  characters?: boolean;
  digits?: DigitStyle | false;
  zwnj?: boolean;
  spacing?: boolean;
}

export const DEFAULT_NORMALIZE_OPTIONS: Required<NormalizeOptions> = {
  characters: true,
  digits: "fa",
  zwnj: true,
  spacing: true,
};

const PROTECTED_ENTITY_PATTERN =
  /(?:https?:\/\/|www\.)[^\s،؛؟!()«»"[\]{}]+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}|\b[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.(?:com|org|net|io|ir|dev|co|ai|app|gov|edu|me|info)(?:\/[^\s،؛؟!()«»"[\]{}]*)?|\b[A-Za-z0-9_-]+\.(?:pdf|docx?|xlsx?|pptx?|txt|md|csv|json|xml|zip|tar|gz|png|jpe?g|svg|webp|mp4|mp3|ts|tsx|js|jsx|py|html|css)\b/gi;

const MASK_PREFIX = "\uE000";
const MASK_SUFFIX = "\uE001";

function encodeIndexToken(index: number): string {
  return index
    .toString(10)
    .split("")
    .map((digit) => String.fromCharCode(97 + Number(digit)))
    .join("");
}

function maskProtectedEntities(text: string): {
  maskedText: string;
  restore: (normalizedText: string) => string;
} {
  const placeholders: string[] = [];

  const maskedText = text.replace(PROTECTED_ENTITY_PATTERN, (match) => {
    const index = placeholders.length;
    placeholders.push(match);
    return `${MASK_PREFIX}${encodeIndexToken(index)}${MASK_SUFFIX}`;
  });

  if (placeholders.length === 0) {
    return {
      maskedText: text,
      restore: (normalizedText: string) => normalizedText,
    };
  }

  return {
    maskedText,
    restore: (normalizedText: string) => {
      let restored = normalizedText;
      for (let i = 0; i < placeholders.length; i++) {
        const placeholder = `${MASK_PREFIX}${encodeIndexToken(i)}${MASK_SUFFIX}`;
        restored = restored.split(placeholder).join(placeholders[i]);
      }
      return restored;
    },
  };
}

export function normalizePersianText(
  text: string,
  options: NormalizeOptions = {},
): string {
  if (text.length === 0) {
    return "";
  }

  const resolved: Required<NormalizeOptions> = {
    characters: options.characters ?? DEFAULT_NORMALIZE_OPTIONS.characters,
    digits:
      options.digits !== undefined
        ? options.digits
        : DEFAULT_NORMALIZE_OPTIONS.digits,
    zwnj: options.zwnj ?? DEFAULT_NORMALIZE_OPTIONS.zwnj,
    spacing: options.spacing ?? DEFAULT_NORMALIZE_OPTIONS.spacing,
  };

  const { maskedText, restore } = maskProtectedEntities(text);
  let current = maskedText;

  if (resolved.characters) {
    current = normalizeCharacters(current);
  }

  if (resolved.digits !== false) {
    current = normalizeDigits(current, resolved.digits);
  }

  if (resolved.zwnj) {
    current = normalizeZwnj(current);
  }

  if (resolved.spacing) {
    current = normalizeSpacing(current);
  }

  return restore(current);
}