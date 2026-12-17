/**
 * Arabic number words (تفقيط): the words an invoice, a receipt or a contract
 * needs under the total.
 *
 * Arabic agreement is the whole problem. "Three thousand" is ثلاثة آلاف, "eleven
 * thousand" is أحد عشر ألفاً, and the counted noun changes shape again: جنيه،
 * جنيهان، جنيهات، جنيهاً. The functions here apply the CLDR categories to both the
 * number and the currency.
 */

import { arabicPluralCategory } from "./plural.js";

const ONES = ["", "واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة"] as const;
const TEENS = [
  "عشرة",
  "أحد عشر",
  "اثنا عشر",
  "ثلاثة عشر",
  "أربعة عشر",
  "خمسة عشر",
  "ستة عشر",
  "سبعة عشر",
  "ثمانية عشر",
  "تسعة عشر",
] as const;
const TENS = ["", "عشرة", "عشرون", "ثلاثون", "أربعون", "خمسون", "ستون", "سبعون", "ثمانون", "تسعون"] as const;
const HUNDREDS = [
  "",
  "مائة",
  "مائتان",
  "ثلاثمائة",
  "أربعمائة",
  "خمسمائة",
  "ستمائة",
  "سبعمائة",
  "ثمانمائة",
  "تسعمائة",
] as const;

/** 1-99 without the hundreds. */
function belowHundred(value: number): string {
  if (value < 10) return ONES[value] ?? "";
  if (value === 10) return TEENS[0];
  if (value < 20) return TEENS[value - 10] ?? "";
  const unit = value % 10;
  const ten = TENS[Math.floor(value / 10)] ?? "";
  return unit === 0 ? ten : `${ONES[unit]} و${ten}`;
}

/** 0-999. */
function belowThousand(value: number): string {
  const hundreds = Math.floor(value / 100);
  const rest = value % 100;
  if (hundreds === 0) return belowHundred(rest);
  const head = HUNDREDS[hundreds] ?? "";
  if (rest === 0) return head;
  return `${head} و${belowHundred(rest)}`;
}

/** The counted scale word for a group: 3 آلاف, 11 ألفاً, 200 ألف. */
function scaleWord(count: number, singular: string, dual: string, plural: string, accusative: string): string {
  if (count === 1) return singular;
  if (count === 2) return dual;
  if (count >= 3 && count <= 10) {
    const unit = count === 10 ? "عشرة" : ONES[count];
    return `${unit} ${plural}`;
  }
  if (count >= 11 && count <= 99) return `${belowHundred(count)} ${accusative}`;
  return `${belowThousand(count)} ${singular}`;
}

const GROUPS: readonly [number, (count: number) => string][] = [
  [1_000_000_000, (c) => scaleWord(c, "مليار", "ملياران", "مليارات", "ملياراً")],
  [1_000_000, (c) => scaleWord(c, "مليون", "مليونان", "ملايين", "مليوناً")],
  [1_000, (c) => scaleWord(c, "ألف", "ألفان", "آلاف", "ألفاً")],
];

/**
 * A number written out in Arabic: `1250` becomes "ألف ومائتان وخمسون".
 *
 * Integers up to the billions. Fractions are rounded to the nearest integer,
 * because a tafqit line is always about a whole amount of money.
 */
export function numberToArabicWords(value: number): string {
  if (!Number.isFinite(value)) return "-";
  const rounded = Math.round(value);
  if (rounded === 0) return "صفر";
  if (rounded < 0) return `سالب ${numberToArabicWords(-rounded)}`;

  const parts: string[] = [];
  let rest = rounded;
  for (const [size, word] of GROUPS) {
    const count = Math.floor(rest / size);
    if (count > 0) {
      parts.push(word(count));
      rest %= size;
    }
  }
  if (rest > 0) parts.push(belowThousand(rest));
  return parts.join(" و");
}

export interface CurrencyWords {
  /** Singular: جنيه. */
  one: string;
  /** Dual: جنيهان. */
  two: string;
  /** 3-10: جنيهات. */
  few: string;
  /** 11-99: جنيهاً. */
  many: string;
  /** 100+: جنيه. */
  other: string;
}

/** Currency names for the codes an Arabic app meets most often. */
export const CURRENCY_WORDS: Record<string, CurrencyWords> = {
  EGP: { one: "جنيه مصري", two: "جنيهان مصريان", few: "جنيهات مصرية", many: "جنيهاً مصرياً", other: "جنيه مصري" },
  USD: { one: "دولار أمريكي", two: "دولاران أمريكيان", few: "دولارات أمريكية", many: "دولاراً أمريكياً", other: "دولار أمريكي" },
  EUR: { one: "يورو", two: "يوروان", few: "يوروات", many: "يورو", other: "يورو" },
  SAR: { one: "ريال سعودي", two: "ريالان سعوديان", few: "ريالات سعودية", many: "ريالاً سعودياً", other: "ريال سعودي" },
  AED: { one: "درهم إماراتي", two: "درهمان إماراتيان", few: "دراهم إماراتية", many: "درهماً إماراتياً", other: "درهم إماراتي" },
  KWD: { one: "دينار كويتي", two: "ديناران كويتيان", few: "دنانير كويتية", many: "ديناراً كويتياً", other: "دينار كويتي" },
  QAR: { one: "ريال قطري", two: "ريالان قطريان", few: "ريالات قطرية", many: "ريالاً قطرياً", other: "ريال قطري" },
  JOD: { one: "دينار أردني", two: "ديناران أردنيان", few: "دنانير أردنية", many: "ديناراً أردنياً", other: "دينار أردني" },
};

/** Picks the currency form that agrees with the amount. */
export function currencyForm(amount: number, words: CurrencyWords): string {
  const category = arabicPluralCategory(Math.abs(Math.round(amount)));
  const form =
    category === "zero" || category === "other"
      ? words.other
      : category === "one"
        ? words.one
        : category === "two"
          ? words.two
          : category === "few"
            ? words.few
            : words.many;
  return form;
}

/**
 * The tafqit line for an amount: `1500` in EGP becomes "ألف وخمسمائة جنيه مصري".
 * Returns `undefined` for a currency code that has no words here.
 */
export function currencyToWords(amount: number, code = "EGP"): string | undefined {
  const words = CURRENCY_WORDS[code.toUpperCase()];
  if (!words || !Number.isFinite(amount)) return undefined;
  const rounded = Math.round(amount);
  // One and two carry the number inside the noun: جنيه واحد، جنيهان.
  if (rounded === 1) return `${words.one} واحد`;
  if (rounded === 2) return words.two;
  if (rounded === 0) return `صفر ${words.other}`;
  return `${numberToArabicWords(rounded)} ${currencyForm(rounded, words)}`;
}
