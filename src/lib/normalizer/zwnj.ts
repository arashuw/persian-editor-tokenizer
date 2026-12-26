const ZWNJ = "\u200C";
const PERSIAN_LETTER =
  "\\u0621-\\u063A\\u0641-\\u064A\\u067E\\u0686\\u0698\\u06A9\\u06AF\\u06C0\\u06CC";

const DUPLICATE_ZWNJ_REGEX = new RegExp(`${ZWNJ}{2,}`, "g");
const ZWNJ_ADJACENT_TO_SPACE_REGEX = new RegExp(
  `(?:[ \\t]+${ZWNJ}+|${ZWNJ}+[ \\t]+)`,
  "g",
);
const LEADING_TRAILING_ZWNJ_REGEX = new RegExp(
  `(^|[^${PERSIAN_LETTER}])${ZWNJ}+|${ZWNJ}+(?=$|[^${PERSIAN_LETTER}])`,
  "gu",
);

const MI_PREFIX_REGEX = new RegExp(
  `(^|[^${PERSIAN_LETTER}${ZWNJ}])(ن?می)[ \\t]+([${PERSIAN_LETTER}]+)`,
  "gu",
);

const HA_SUFFIX_REGEX = new RegExp(
  `([${PERSIAN_LETTER}]+)[ \\t]+(ها(?:ی|یی|یم|یت|یش|یمان|یتان|یشان)?)(?=$|[^${PERSIAN_LETTER}${ZWNJ}])`,
  "gu",
);

const TAR_SUFFIX_REGEX = new RegExp(
  `([${PERSIAN_LETTER}]+)[ \\t]+(تر(?:ین)?)(?=$|[^${PERSIAN_LETTER}${ZWNJ}])(?:[ \\t]+و[ \\t]+(تازه|خشک|تمیز)(?=$|[^${PERSIAN_LETTER}${ZWNJ}])(?![ \\t]+تر(?:ین)?(?=$|[^${PERSIAN_LETTER}${ZWNJ}])))?`,
  "gu",
);

const MI_NO_ZWNJ_NEXT_WORDS = new Set([
  "ناب",
  "سرخ",
  "خالص",
  "کهنه",
  "انگور",
  "خوشگوار",
  "و",
  "را",
  "هم",
  "نیز",
]);

const TAR_NO_ZWNJ_PREV_WORDS = new Set([
  "لباس",
  "پیراهن",
  "دامن",
  "پارچه",
  "زمین",
  "خاک",
  "هوا",
  "موی",
  "مو",
  "دست",
  "پا",
  "چشم",
  "لب",
  "نان",
  "برنج",
  "میوه",
  "گل",
  "گیاه",
  "چوب",
  "برگ",
  "کفش",
  "جوراب",
]);

export function normalizeZwnj(text: string): string {
  if (text.length === 0) {
    return "";
  }

  let result = text.replace(DUPLICATE_ZWNJ_REGEX, ZWNJ);
  result = result.replace(ZWNJ_ADJACENT_TO_SPACE_REGEX, " ");
  result = result.replace(LEADING_TRAILING_ZWNJ_REGEX, "$1");

  result = result.replace(
    MI_PREFIX_REGEX,
    (fullMatch, boundary: string, prefix: string, nextWord: string) => {
      if (prefix === "می" && MI_NO_ZWNJ_NEXT_WORDS.has(nextWord)) {
        return fullMatch;
      }
      return `${boundary}${prefix}${ZWNJ}${nextWord}`;
    },
  );

  result = result.replace(
    HA_SUFFIX_REGEX,
    (_fullMatch, stem: string, suffix: string) => `${stem}${ZWNJ}${suffix}`,
  );

  result = result.replace(
    TAR_SUFFIX_REGEX,
    (
      fullMatch,
      stem: string,
      suffix: string,
      idiomTail: string | undefined,
    ) => {
      if (TAR_NO_ZWNJ_PREV_WORDS.has(stem)) {
        return fullMatch;
      }
      if (idiomTail) {
        return `${stem}${ZWNJ}${suffix} و ${idiomTail}`;
      }
      return `${stem}${ZWNJ}${suffix}`;
    },
  );

  return result;
}