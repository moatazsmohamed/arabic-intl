/**
 * Sorting and matching Arabic text.
 *
 * Two things break naive Arabic search and sorting:
 *
 * - **Diacritics and letter variants.** "مُحَمَّد" and "محمد" are the same name, and
 *   أ إ آ ا are one letter with four spellings. A user who types "احمد" expects to
 *   find "أحمد".
 * - **Digits.** Sorting strings that end in numbers with `<` puts "ملف 10" before
 *   "ملف 2". `Intl.Collator` with `numeric` fixes that.
 */

export interface NormalizeOptions {
  /** Remove tashkeel (harakat) and the dagger alef. Default true. */
  diacritics?: boolean;
  /** Remove tatweel, the letter-stretching character. Default true. */
  tatweel?: boolean;
  /** Fold أ إ آ ٱ to bare alef. Default true. */
  alef?: boolean;
  /** Fold alef maqsura (ى) to ya (ي). Default true. */
  ya?: boolean;
  /** Fold ta marbuta (ة) to ha (ه), as Egyptian search does. Default false. */
  taMarbuta?: boolean;
}

const TASHKEEL = /[\u064B-\u0652\u0670\u0640]/g;

/**
 * A comparable form of Arabic text: `"مُحَمَّد"` and `"أحمد"` both fold down to a
 * bare skeleton, so a search box can match what the user actually typed.
 */
export function normalizeArabic(value: string, options: NormalizeOptions = {}): string {
  const {
    diacritics = true,
    tatweel = true,
    alef = true,
    ya = true,
    taMarbuta = false,
  } = options;

  let text = value;
  if (diacritics && tatweel) text = text.replace(TASHKEEL, "");
  else if (diacritics) text = text.replace(/[\u064B-\u0652\u0670]/g, "");
  else if (tatweel) text = text.replace(/\u0640/g, "");

  if (alef) text = text.replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627");
  if (ya) text = text.replace(/\u0649/g, "\u064A");
  if (taMarbuta) text = text.replace(/\u0629/g, "\u0647");
  return text;
}

export interface CollatorOptions extends NormalizeOptions {
  /** Compare numbers inside strings as numbers. Default true. */
  numeric?: boolean;
  /** `base` ignores diacritics and case, `variant` is exact. Default `base`. */
  sensitivity?: "base" | "accent" | "case" | "variant";
}

function collatorFor(options: CollatorOptions): Intl.Collator {
  const { numeric = true, sensitivity = "base" } = options;
  return new Intl.Collator("ar", { numeric, sensitivity, ignorePunctuation: true });
}

/**
 * An `Intl.Collator` for Arabic that folds the letter variants first, so أ and ا
 * sort together and "ملف 2" comes before "ملف 10".
 */
export function arabicCollator(options: CollatorOptions = {}): Intl.Collator {
  const base = collatorFor(options);
  const normalize = (text: string): string => normalizeArabic(text, options);
  // A Collator cannot pre-process its input, so wrap compare with normalization.
  return {
    compare: (a: string, b: string): number => base.compare(normalize(a), normalize(b)),
    resolvedOptions: () => base.resolvedOptions(),
  } as Intl.Collator;
}

/** `-1 | 0 | 1`, the way `Array.prototype.sort` wants it. */
export function compareArabic(a: string, b: string, options: CollatorOptions = {}): number {
  return collatorFor(options).compare(normalizeArabic(a, options), normalizeArabic(b, options));
}

/**
 * A sorted copy of the list: `sortArabic(["ملف 10", "ملف 2"])` gives
 * `["ملف 2", "ملف 10"]`.
 */
export function sortArabic<T extends string>(values: readonly T[], options: CollatorOptions = {}): T[] {
  const collator = collatorFor(options);
  return [...values].sort((a, b) => collator.compare(normalizeArabic(a, options), normalizeArabic(b, options)));
}
