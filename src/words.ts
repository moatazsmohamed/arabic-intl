/**
 * Arabic number words (تفقيط): the words an invoice, a receipt or a contract
 * needs under the total.
 *
 * Arabic agreement is the whole problem. "Three thousand" is ثلاثة آلاف, "eleven
 * thousand" is أحد عشر ألفاً, and the counted noun changes shape again: جنيه،
 * جنيهان، جنيهات، جنيهاً. The functions here apply the CLDR categories to both the
 * number and the currency, down to the fraction.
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
  /** The smaller unit: قرش, هللة, فلس. */
  fraction?: CurrencyWords & { per: number };
}

/** Currency names for the codes an Arabic app meets most often. */
export const CURRENCY_WORDS: Record<string, CurrencyWords> = {
  EGP: {
    one: "جنيه مصري",
    two: "جنيهان مصريان",
    few: "جنيهات مصرية",
    many: "جنيهاً مصرياً",
    other: "جنيه مصري",
    fraction: { one: "قرش", two: "قرشان", few: "قروش", many: "قرشاً", other: "قرش", per: 100 },
  },
  USD: {
    one: "دولار أمريكي",
    two: "دولاران أمريكيان",
    few: "دولارات أمريكية",
    many: "دولاراً أمريكياً",
    other: "دولار أمريكي",
    fraction: { one: "سنت", two: "سنتان", few: "سنتات", many: "سنتاً", other: "سنت", per: 100 },
  },
  EUR: {
    one: "يورو",
    two: "يوروان",
    few: "يوروات",
    many: "يورو",
    other: "يورو",
    fraction: { one: "سنت", two: "سنتان", few: "سنتات", many: "سنتاً", other: "سنت", per: 100 },
  },
  GBP: {
    one: "جنيه إسترليني",
    two: "جنيهان إسترلينيان",
    few: "جنيهات إسترلينية",
    many: "جنيهاً إسترلينياً",
    other: "جنيه إسترليني",
    fraction: { one: "بنس", two: "بنسان", few: "بنسات", many: "بنساً", other: "بنس", per: 100 },
  },
  SAR: {
    one: "ريال سعودي",
    two: "ريالان سعوديان",
    few: "ريالات سعودية",
    many: "ريالاً سعودياً",
    other: "ريال سعودي",
    fraction: { one: "هللة", two: "هللتان", few: "هللات", many: "هللة", other: "هللة", per: 100 },
  },
  AED: {
    one: "درهم إماراتي",
    two: "درهمان إماراتيان",
    few: "دراهم إماراتية",
    many: "درهماً إماراتياً",
    other: "درهم إماراتي",
    fraction: { one: "فلس", two: "فلسان", few: "فلوس", many: "فلساً", other: "فلس", per: 100 },
  },
  KWD: {
    one: "دينار كويتي",
    two: "ديناران كويتيان",
    few: "دنانير كويتية",
    many: "ديناراً كويتياً",
    other: "دينار كويتي",
    fraction: { one: "فلس", two: "فلسان", few: "فلوس", many: "فلساً", other: "فلس", per: 1000 },
  },
  BHD: {
    one: "دينار بحريني",
    two: "ديناران بحرينيان",
    few: "دنانير بحرينية",
    many: "ديناراً بحرينياً",
    other: "دينار بحريني",
    fraction: { one: "فلس", two: "فلسان", few: "فلوس", many: "فلساً", other: "فلس", per: 1000 },
  },
  OMR: {
    one: "ريال عماني",
    two: "ريالان عمانيان",
    few: "ريالات عمانية",
    many: "ريالاً عمانياً",
    other: "ريال عماني",
    fraction: { one: "بيسة", two: "بيستان", few: "بيسات", many: "بيسة", other: "بيسة", per: 1000 },
  },
  QAR: {
    one: "ريال قطري",
    two: "ريالان قطريان",
    few: "ريالات قطرية",
    many: "ريالاً قطرياً",
    other: "ريال قطري",
    fraction: { one: "درهم", two: "درهمان", few: "دراهم", many: "درهماً", other: "درهم", per: 100 },
  },
  JOD: {
    one: "دينار أردني",
    two: "ديناران أردنيان",
    few: "دنانير أردنية",
    many: "ديناراً أردنياً",
    other: "دينار أردني",
    fraction: { one: "قرش", two: "قرشان", few: "قروش", many: "قرشاً", other: "قرش", per: 100 },
  },
  IQD: {
    one: "دينار عراقي",
    two: "ديناران عراقيان",
    few: "دنانير عراقية",
    many: "ديناراً عراقياً",
    other: "دينار عراقي",
    fraction: { one: "فلس", two: "فلسان", few: "فلوس", many: "فلساً", other: "فلس", per: 1000 },
  },
  LYD: {
    one: "دينار ليبي",
    two: "ديناران ليبيان",
    few: "دنانير ليبية",
    many: "ديناراً ليبياً",
    other: "دينار ليبي",
    fraction: { one: "درهم", two: "درهمان", few: "دراهم", many: "درهماً", other: "درهم", per: 100 },
  },
  SDG: {
    one: "جنيه سوداني",
    two: "جنيهان سودانيان",
    few: "جنيهات سودانية",
    many: "جنيهاً سودانياً",
    other: "جنيه سوداني",
    fraction: { one: "قرش", two: "قرشان", few: "قروش", many: "قرشاً", other: "قرش", per: 100 },
  },
  SYP: {
    one: "ليرة سورية",
    two: "ليرتان سوريتان",
    few: "ليرات سورية",
    many: "ليرة سورية",
    other: "ليرة سورية",
    fraction: { one: "قرش", two: "قرشان", few: "قروش", many: "قرشاً", other: "قرش", per: 100 },
  },
  LBP: {
    one: "ليرة لبنانية",
    two: "ليرتان لبنانيتان",
    few: "ليرات لبنانية",
    many: "ليرة لبنانية",
    other: "ليرة لبنانية",
    fraction: { one: "قرش", two: "قرشان", few: "قروش", many: "قرشاً", other: "قرش", per: 100 },
  },
  MAD: {
    one: "درهم مغربي",
    two: "درهمان مغربيان",
    few: "دراهم مغربية",
    many: "درهماً مغربياً",
    other: "درهم مغربي",
    fraction: { one: "سنتيم", two: "سنتيمان", few: "سنتيمات", many: "سنتيماً", other: "سنتيم", per: 100 },
  },
  TND: {
    one: "دينار تونسي",
    two: "ديناران تونسيان",
    few: "دنانير تونسية",
    many: "ديناراً تونسياً",
    other: "دينار تونسي",
    fraction: { one: "مليم", two: "مليمان", few: "مليمات", many: "مليماً", other: "مليم", per: 1000 },
  },
  DZD: {
    one: "دينار جزائري",
    two: "ديناران جزائريان",
    few: "دنانير جزائرية",
    many: "ديناراً جزائرياً",
    other: "دينار جزائري",
    fraction: { one: "سنتيم", two: "سنتيمان", few: "سنتيمات", many: "سنتيماً", other: "سنتيم", per: 100 },
  },
  TRY: {
    one: "ليرة تركية",
    two: "ليرتان تركيتان",
    few: "ليرات تركية",
    many: "ليرة تركية",
    other: "ليرة تركية",
    fraction: { one: "قرش", two: "قرشان", few: "قروش", many: "قرشاً", other: "قرش", per: 100 },
  },
  CHF: {
    one: "فرنك سويسري",
    two: "فرنكان سويسريان",
    few: "فرنكات سويسرية",
    many: "فرنكاً سويسرياً",
    other: "فرنك سويسري",
    fraction: { one: "سنتيم", two: "سنتيمان", few: "سنتيمات", many: "سنتيماً", other: "سنتيم", per: 100 },
  },
};

/** The counted noun that agrees with the amount. */
export function currencyForm(amount: number, words: CurrencyWords): string {
  const category = arabicPluralCategory(Math.abs(Math.round(amount)));
  if (category === "zero" || category === "other") return words.other;
  if (category === "one") return words.one;
  if (category === "two") return words.two;
  if (category === "few") return words.few;
  return words.many;
}

/** "جنيه مصري واحد", "جنيهان مصريان", "ثلاثة جنيهات مصرية". */
function counted(amount: number, words: CurrencyWords): string {
  if (amount === 1) return `${words.one} واحد`;
  if (amount === 2) return words.two;
  return `${numberToArabicWords(amount)} ${currencyForm(amount, words)}`;
}

/**
 * The tafqit line for an amount: `1500` in EGP becomes "ألف وخمسمائة جنيه مصري".
 *
 * With `fractions`, the smaller unit follows when the amount has one:
 * `1500.75` becomes "ألف وخمسمائة جنيه مصري وخمسة وسبعون قرشاً".
 * Returns `undefined` for a currency code that has no words here.
 */
export function currencyToWords(
  amount: number,
  code = "EGP",
  options: { fractions?: boolean } = {},
): string | undefined {
  const words = CURRENCY_WORDS[code.toUpperCase()];
  if (!words || !Number.isFinite(amount)) return undefined;

  const negative = amount < 0;
  const per = words.fraction?.per ?? 100;
  const total = Math.round(Math.abs(amount) * per);
  const whole = Math.floor(total / per);
  const rest = total - whole * per;

  const parts: string[] = [whole === 0 ? `صفر ${words.other}` : counted(whole, words)];
  if (options.fractions && words.fraction && rest > 0) {
    parts.push(counted(rest, words.fraction));
  }
  return `${negative ? "سالب " : ""}${parts.join(" و")}`;
}
