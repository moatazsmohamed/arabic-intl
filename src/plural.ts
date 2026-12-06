/**
 * Arabic plural selection, following the CLDR categories for `ar`.
 *
 * Arabic does not have two forms, it has six: zero, one, two (dual), few (3–10),
 * many (11–99) and other (100+). Writing `count === 1 ? "يوم" : "أيام"` is the
 * classic bug: 2 wants "يومان" and 11 wants "يوماً".
 */

export type ArabicPluralCategory = "zero" | "one" | "two" | "few" | "many" | "other";

export interface ArabicPluralForms {
  /** 0, falls back to `other` when omitted. */
  zero?: string;
  one: string;
  two: string;
  few: string;
  many: string;
  other: string;
}

/** The CLDR plural category for a count in Arabic. */
export function arabicPluralCategory(count: number): ArabicPluralCategory {
  const n = Math.abs(count);
  if (!Number.isInteger(n)) return "other";
  if (n === 0) return "zero";
  if (n === 1) return "one";
  if (n === 2) return "two";
  const mod100 = n % 100;
  if (mod100 >= 3 && mod100 <= 10) return "few";
  if (mod100 >= 11 && mod100 <= 99) return "many";
  return "other";
}

/**
 * Picks the right Arabic form for a count:
 *
 * ```ts
 * arabicPlural(3, { one: "يوم", two: "يومان", few: "أيام", many: "يوماً", other: "يوم" }) // "أيام"
 * ```
 */
export function arabicPlural(count: number, forms: ArabicPluralForms): string {
  const category = arabicPluralCategory(count);
  if (category === "zero") return forms.zero ?? forms.other;
  return forms[category];
}
