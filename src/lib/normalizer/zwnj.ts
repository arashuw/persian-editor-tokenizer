const ZWNJ = "\u200C";

const PERSIAN_LETTER =
  "\\u0621-\\u063A\\u0641-\\u064A\\u067E\\u0686\\u0698\\u06A9\\u06AF\\u06C0\\u06CC";

// کلماتی که بعد از «می» (به‌معنی شراب یا اسم) می‌آیند و نباید با نیم‌فاصله بچسبند
const MEY_FOLLOWING_EXCEPTIONS = new Set([
  "ناب",
  "کهنه",
  "گلگون",
  "ارغوانی",
  "سرخ",
  "تلخ",
  "شیرین",
  "صافی",
  "حرام",
  "حلال",
  "و",
  "یا",
  "را",
  "از",
  "در",
  "به",
  "با",
  "برای",
  "تا",
  "که",
  "است",
  "بود",
]);

// اسم‌هایی که «تر» بعد از آن‌ها صفت (به‌معنی خیس/مرطوب) است نه پسوند تفضیلی
const TAR_PRECEDING_EXCEPTIONS = new Set([
  "لباس",
  "زمین",
  "خاک",
  "هوا",
  "مو",
  "موهای",
  "دست",
  "چشم",
  "چوب",
  "پارچه",
  "حوله",
  "کفش",
  "جوراب",
  "برگ",
  "چمن",
  "جاده",
  "خیابان",
  "دیوار",
  "کاغذ",
  "نان",
  "سبزی",
  "میوه",
  "گل",
  "پنبه",
  "پشم",
]);

const MEY_PREFIX_PATTERN = new RegExp(
  `(^|[^\\p{L}\\u200C])(ن?می)[ \\t]+([${PERSIAN_LETTER}]+)`,
  "gu"
);

const HA_SUFFIX_PATTERN = new RegExp(
  `([${PERSIAN_LETTER}])[ \\t]+(ها(?:ی(?:ی|م|ت|ش|مان|تان|شان)?)?)(?=$|[^\\p{L}\\u200C])`,
  "gu"
);

const TAR_SUFFIX_PATTERN = new RegExp(
  `([${PERSIAN_LETTER}]+)[ \\t]+(تر(?:ین)?)(?=$|[^\\p{L}\\u200C])(?:[ \\t]+و[ \\t]+(تازه|خشک|تمیز)(?=$|[^\\p{L}\\u200C]))?`,
  "gu"
);

export function normalizeZwnj(text: string): string {
  return (
    text
      // ۱. تبدیل چند نیم‌فاصله‌ی پشت‌سرهم به یک نیم‌فاصله
      .replace(/\u200C{2,}/g, ZWNJ)
      // ۲. حذف نیم‌فاصله‌ی سرگردان در ابتدا یا انتهای کلمه
      .replace(/(^|[ \t\r\n])\u200C/g, "$1")
      .replace(/\u200C([ \t\r\n]|$)/g, "$1")
      // ۳. افزودن نیم‌فاصله بعد از پیشوندهای «می» و «نمی» با رعایت استثناها
      .replace(
        MEY_PREFIX_PATTERN,
        (fullMatch, boundary: string, prefix: string, nextWord: string) => {
          if (prefix === "می" && MEY_FOLLOWING_EXCEPTIONS.has(nextWord)) {
            return fullMatch;
          }
          return `${boundary}${prefix}${ZWNJ}${nextWord}`;
        }
      )
      // ۴. افزودن نیم‌فاصله قبل از پسوند جمع «ها» و مشتقات آن
      .replace(HA_SUFFIX_PATTERN, `$1${ZWNJ}$2`)
      // ۵. افزودن نیم‌فاصله قبل از پسوندهای «تر» و «ترین» با رعایت استثناها
      // ۵. افزودن نیم‌فاصله قبل از پسوندهای «تر» و «ترین» با رعایت استثناها
      .replace(
        TAR_SUFFIX_PATTERN,
        (
          fullMatch,
          prevWord: string,
          suffix: string,
          idiomWord?: string
        ) => {
          if (
            suffix === "تر" &&
            (TAR_PRECEDING_EXCEPTIONS.has(prevWord) || Boolean(idiomWord))
          ) {
            return fullMatch;
          }
          return idiomWord
            ? `${prevWord}${ZWNJ}${suffix} و ${idiomWord}`
            : `${prevWord}${ZWNJ}${suffix}`;
        }
      )
  );
}
