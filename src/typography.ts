import { bidiIsolate, stripBidiMarks, type BidiDirection } from "./bidi.js";

/**
 * Arabic UI typography helpers. Grapheme boundaries use Intl.Segmenter, so a
 * base letter and its tashkeel, emoji sequences and surrogate pairs are never
 * cut in half. No string reversal or manual Arabic shaping is performed.
 */
let cachedSegmenter: Intl.Segmenter | undefined;

function segmenter(): Intl.Segmenter {
  if (typeof Intl.Segmenter !== "function") {
    throw new Error("Arabic typography requires Intl.Segmenter");
  }
  return cachedSegmenter ??= new Intl.Segmenter("ar", { granularity: "grapheme" });
}

/** Split text into user-perceived characters, preserving every input code unit. */
export function splitGraphemes(text: string): string[] {
  return Array.from(segmenter().segment(text), ({ segment }) => segment);
}

/** Count grapheme clusters rather than UTF-16 code units. */
export function graphemeLength(text: string): number {
  let count = 0;
  for (const _segment of segmenter().segment(text)) count++;
  return count;
}

/**
 * Truncate to at most max grapheme clusters, including the suffix (default …).
 * If the original fits, return it unchanged. A limit of 0 returns an empty
 * string. If the suffix itself is longer than max, clip the suffix by clusters.
 */
export function truncateGraphemes(text: string, max: number, suffix = "…"): string {
  if (!Number.isSafeInteger(max) || max < 0) {
    throw new RangeError("max must be a non-negative safe integer");
  }
  if (max === 0 || text === "") return "";
  const initial: string[] = [];
  for (const { segment } of segmenter().segment(text)) {
    if (initial.length === max) {
      const tail = splitGraphemes(suffix).slice(0, max);
      return initial.slice(0, max - tail.length).join("") + tail.join("");
    }
    initial.push(segment);
  }
  return text;
}

const LETTER = /\p{L}/u;
const ARABIC_SCRIPT = /\p{Script=Arabic}/u;
const LATIN_SCRIPT = /\p{Script=Latin}/u;
const BIDI_CONTROL = /[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/u;
const PARAGRAPH_BREAK = /[\r\n\u000B\u000C\u001C-\u001E\u0085\u2028\u2029]/u;

export type ArabicLatinDirection = "rtl" | "ltr" | "neutral";

export interface ArabicLatinAnalysis {
  /** First Arabic- or Latin-script letter; neutral if neither script has one. */
  firstDirection: ArabicLatinDirection;
  hasArabicLetters: boolean;
  hasLatinLetters: boolean;
  mixedArabicLatin: boolean;
  hasBidiControls: boolean;
}

/**
 * Arabic/Latin script analysis for mixed-language labels, not a full Unicode
 * bidi algorithm. Digits, punctuation and combining marks are not letters.
 * Other scripts do not determine firstDirection; use dir="auto" for arbitrary
 * multilingual DOM content.
 */
export function analyzeArabicLatinText(text: string): ArabicLatinAnalysis {
  let firstDirection: ArabicLatinDirection = "neutral";
  let hasArabicLetters = false;
  let hasLatinLetters = false;
  for (const char of text) {
    if (!LETTER.test(char)) continue;
    if (ARABIC_SCRIPT.test(char)) {
      hasArabicLetters = true;
      if (firstDirection === "neutral") firstDirection = "rtl";
    } else if (LATIN_SCRIPT.test(char)) {
      hasLatinLetters = true;
      if (firstDirection === "neutral") firstDirection = "ltr";
    }
  }
  return {
    firstDirection,
    hasArabicLetters,
    hasLatinLetters,
    mixedArabicLatin: hasArabicLetters && hasLatinLetters,
    hasBidiControls: BIDI_CONTROL.test(text),
  };
}

/**
 * Isolate a single-line dynamic label after removing pre-existing bidi marks
 * that could terminate or alter the wrapper. Keep joiners and other text
 * unchanged. Reject paragraph breaks; isolate each paragraph separately.
 * For HTML, render the returned value as text (not raw markup), or use <bdi>.
 */
export function isolateInlineText(text: string, direction: BidiDirection = "auto"): string {
  if (PARAGRAPH_BREAK.test(text)) {
    throw new RangeError("isolateInlineText accepts one line; split paragraphs first");
  }
  const clean = stripBidiMarks(text);
  return clean === "" ? "" : bidiIsolate(clean, direction);
}
