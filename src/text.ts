/**
 * Small text helpers that behave the same in Arabic and English.
 *
 * Both functions are Unicode-aware rather than ASCII-shaped: `initials` splits on
 * whitespace and takes real code points (so an Arabic name yields Arabic initials),
 * and `slugify` keeps Arabic letters instead of deleting them.
 */

const PLACEHOLDER = "—";

/** First letters of the first and last word: "Moataz Mohamed" → "MM", "معتز محمد" → "مم". */
export function initials(name: string | null | undefined): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return PLACEHOLDER;
  const first = [...(parts[0] ?? "")];
  if (parts.length === 1) return first.slice(0, 2).join("").toUpperCase();
  const last = [...(parts[parts.length - 1] ?? "")];
  return `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase();
}

/**
 * URL-safe slug that keeps any letter or digit, Arabic included:
 * `"مرحبا بالعالم Hello!"` → `"مرحبا-بالعالم-hello"`.
 */
export function slugify(value: string, maxLength = 48): string {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  return slug.slice(0, Math.max(1, maxLength)).replace(/-+$/g, "");
}

const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const LATIN_DIGITS = "0123456789";

/** `"2026"` → `"٢٠٢٦"`. */
export function toArabicDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (digit) => ARABIC_DIGITS[Number(digit)] ?? digit);
}

/** `"٢٠٢٦"` → `"2026"`, so a value typed on an Arabic keyboard can be parsed. */
export function toLatinDigits(value: string | number): string {
  return String(value).replace(/[٠-٩]/g, (digit) => LATIN_DIGITS[ARABIC_DIGITS.indexOf(digit)] ?? digit);
}

/** True when the text contains at least one Arabic letter. */
export function containsArabic(value: string): boolean {
  return /[\u0621-\u064A\u0660-\u0669\u06F0-\u06F9]/.test(value);
}
