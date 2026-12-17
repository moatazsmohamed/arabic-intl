/**
 * Bidirectional text helpers.
 *
 * A right-to-left paragraph that contains a Latin word or a number renders in the
 * wrong order at the edges: "أضف 12 ملف" can put the 12 on the wrong side, and a
 * phone number in an Arabic sentence can flip. The Unicode answer is an isolate:
 * wrap the foreign run in U+2068 (first-strong isolate) and U+2069 (pop).
 */

const FSI = "\u2068";
const LRI = "\u2066";
const RLI = "\u2067";
const PDI = "\u2069";
const BIDI_MARKS = /[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;
const ARABIC_LETTER = /[\u0621-\u064A\u0660-\u0669\u06F0-\u06F9]/;
const LATIN_OR_DIGIT = /[A-Za-z0-9]/;

export type BidiDirection = "auto" | "ltr" | "rtl";

/**
 * Wraps a run of text in a Unicode isolate so it cannot reorder its neighbours:
 * `bidiIsolate("12 GB")` inside an Arabic sentence keeps the digits and the unit
 * together and in order.
 */
export function bidiIsolate(text: string, direction: BidiDirection = "auto"): string {
  const open = direction === "ltr" ? LRI : direction === "rtl" ? RLI : FSI;
  return `${open}${text}${PDI}`;
}

/** Removes the invisible control characters that leak in from copy-pasted text. */
export function stripBidiMarks(text: string): string {
  return text.replace(BIDI_MARKS, "");
}

/**
 * True when the text mixes Arabic with Latin letters or ASCII digits, which is the
 * case that needs an isolate. A pure Arabic line does not.
 */
export function hasBidiConflict(text: string): boolean {
  return ARABIC_LETTER.test(text) && LATIN_OR_DIGIT.test(text);
}
