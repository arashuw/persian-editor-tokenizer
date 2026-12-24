export interface TokenEstimate {
  estimatedTokens: number;
  persianChars: number;
  latinChars: number;
  otherChars: number;
}

const PERSIAN_ARABIC_REGEX = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
const ASCII_ALNUM_REGEX = /[A-Za-z0-9]/;
const WHITESPACE_REGEX = /\s/;

export function estimateTokens(text: string): TokenEstimate {
  if (text.length === 0) {
    return {
      estimatedTokens: 0,
      persianChars: 0,
      latinChars: 0,
      otherChars: 0,
    };
  }

  let score = 0;
  let persianChars = 0;
  let latinChars = 0;
  let otherChars = 0;

  for (const char of text) {
    if (PERSIAN_ARABIC_REGEX.test(char)) {
      persianChars += 1;
      score += 0.45; // فارسی در مدل‌های مدرن به‌طور میانگین حدود ۲.۲ کاراکتر در هر توکن است
    } else if (char === "\u200C") {
      otherChars += 1;
      score += 0.5; // نیم‌فاصله بسته به ترکیب کلمه گاهی ادغام می‌شود و گاهی توکن جدا می‌گیرد
    } else if (ASCII_ALNUM_REGEX.test(char)) {
      latinChars += 1;
      score += 0.25; // انگلیسی و اعداد لاتین به‌طور میانگین حدود ۴ کاراکتر در هر توکن هستند
    } else if (WHITESPACE_REGEX.test(char)) {
      otherChars += 1;
      score += 0.1; // فاصله‌ها معمولاً به کلمه‌ی بعدی می‌چسبند
    } else {
      otherChars += 1;
      const codePoint = char.codePointAt(0) ?? 0;
      score += codePoint > 0xffff ? 1.5 : 0.5; // ایموجی‌ها معمولاً بیش از یک توکن مصرف می‌کنند
    }
  }

  return {
    estimatedTokens: Math.max(1, Math.round(score)),
    persianChars,
    latinChars,
    otherChars,
  };
}