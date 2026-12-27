import assert from "node:assert/strict";
import { test } from "node:test";
import {
  analyzeArabicLatinText, graphemeLength, isolateInlineText, splitGraphemes,
  truncateGraphemes,
} from "../src/typography.js";

test("graphemes preserve Arabic diacritics, combining marks and emoji", () => {
  assert.deepEqual(splitGraphemes("مُحَمَّد"), ["مُ", "حَ", "مَّ", "د"]);
  assert.deepEqual(splitGraphemes("a\u0301👩🏽‍💻🇪🇬"), ["a\u0301", "👩🏽‍💻", "🇪🇬"]);
  const samples = ["مُحَمَّد", "a\u0301👨‍👩‍👧‍👦🇪🇬", "ب\u200Cت", "\r\n", ""];
  for (const sample of samples) {
    assert.equal(splitGraphemes(sample).join(""), sample);
    assert.equal(graphemeLength(sample), splitGraphemes(sample).length);
  }
  assert.equal(graphemeLength("مُحَمَّد"), 4);
  assert.equal(graphemeLength("👩🏽‍💻🇪🇬"), 2);
});

test("truncate includes suffix in budget without splitting Arabic letters", () => {
  assert.equal(truncateGraphemes("مُحَمَّد", 3), "مُحَ…");
  assert.equal(truncateGraphemes("مُحَمَّد", 4), "مُحَمَّد");
  assert.equal(truncateGraphemes("مُحَمَّد", 2, ""), "مُحَ");
  assert.equal(truncateGraphemes("مُحَمَّد", 0), "");
});

test("truncate never cuts emoji, regional-indicator flag or custom suffix", () => {
  assert.equal(truncateGraphemes("👩🏽‍💻🇪🇬abc", 3), "👩🏽‍💻🇪🇬…");
  assert.equal(truncateGraphemes("longer", 1, "🇪🇬👩🏽‍💻"), "🇪🇬");
  assert.equal(truncateGraphemes("longer", 2, "..."), "..");
  assert.equal(truncateGraphemes("hi", 6, "lengthy"), "hi");
  assert.equal(truncateGraphemes("", 4), "");
});

test("truncate validates the length budget", () => {
  for (const invalid of [-1, 1.2, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => truncateGraphemes("المحتوى", invalid), RangeError);
  }
});

test("grapheme budgets hold across a mixed script and emoji fixture", () => {
  const samples = ["مَرْحَبًا 👩🏽‍💻", "🇪🇬 مرحبًا 24", "a\u0301b👨‍👩‍👧‍👦", "مُحَمَّد", "123"];
  for (const sample of samples) {
    for (let max = 0; max <= 9; max++) {
      for (const suffix of ["…", "", "...", "👋🏽"]) {
        const truncated = truncateGraphemes(sample, max, suffix);
        assert.ok(graphemeLength(truncated) <= max, JSON.stringify({ sample, max, suffix, truncated }));
        if (graphemeLength(sample) <= max) assert.equal(truncated, sample);
      }
    }
  }
});

test("mixed Arabic/Latin analysis checks first recognized letter, not first digit", () => {
  assert.deepEqual(analyzeArabicLatinText("123 مُحَمَّد CPU"), {
    firstDirection: "rtl", hasArabicLetters: true, hasLatinLetters: true,
    mixedArabicLatin: true, hasBidiControls: false,
  });
  assert.equal(analyzeArabicLatinText("٣ CPU محمد").firstDirection, "ltr");
  assert.equal(analyzeArabicLatinText("é مرحبا").firstDirection, "ltr");
  assert.equal(analyzeArabicLatinText("پ").firstDirection, "rtl");
});

test("digits and marks are neutral and aren't counted as Arabic letters", () => {
  assert.deepEqual(analyzeArabicLatinText("١٢٣ ۱۲۳ 123 !\u064E"), {
    firstDirection: "neutral", hasArabicLetters: false, hasLatinLetters: false,
    mixedArabicLatin: false, hasBidiControls: false,
  });
  assert.equal(analyzeArabicLatinText("中文").firstDirection, "neutral");
  assert.equal(analyzeArabicLatinText("عربي").mixedArabicLatin, false);
});

test("inline isolation removes embedded bidi controls, not joiners or marks", () => {
  const label = "a\u2069b\u202Eمُ\u200Cح\u200D\u061C";
  const analysis = analyzeArabicLatinText(label);
  assert.equal(analysis.hasBidiControls, true);
  const safe = isolateInlineText(label);
  assert.equal(safe, "\u2068abمُ\u200Cح\u200D\u2069");
  assert.equal(isolateInlineText("12 GB", "ltr"), "\u206612 GB\u2069");
  assert.equal(isolateInlineText("مُحَمَّد", "rtl"), "\u2067مُحَمَّد\u2069");
  assert.equal(isolateInlineText("\u2068\u2069"), "");
  assert.equal(isolateInlineText(""), "");
});

test("inline isolation rejects text across paragraph boundaries", () => {
  for (const sep of ["\r", "\n", "\r\n", "\u000B", "\u000C", "\u001C", "\u001D", "\u001E", "\u0085", "\u2028", "\u2029"]) {
    assert.throws(() => isolateInlineText("عربي" + sep + "English"), RangeError);
  }
});
