import { countTokens as countO200kTokens } from "gpt-tokenizer/encoding/o200k_base";

export interface TokenEstimate {
  estimatedTokens: number;
  persianChars: number;
  latinChars: number;
  otherChars: number;
}

const PERSIAN_ARABIC_REGEX = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
const ASCII_ALNUM_REGEX = /[A-Za-z0-9]/;

export function estimateTokens(text: string): TokenEstimate {
  if (text.length === 0) {
    return {
      estimatedTokens: 0,
      persianChars: 0,
      latinChars: 0,
      otherChars: 0,
    };
  }

  let persianChars = 0;
  let latinChars = 0;
  let otherChars = 0;

  for (const char of text) {
    if (PERSIAN_ARABIC_REGEX.test(char)) {
      persianChars += 1;
    } else if (ASCII_ALNUM_REGEX.test(char)) {
      latinChars += 1;
    } else {
      otherChars += 1;
    }
  }

  return {
    estimatedTokens: countO200kTokens(text),
    persianChars,
    latinChars,
    otherChars,
  };
}