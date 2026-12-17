import assert from "node:assert/strict";
import { test } from "node:test";
import { CURRENCY_WORDS, currencyToWords, numberToArabicWords } from "../src/index.js";

test("numberToArabicWords handles the units and the teens", () => {
  assert.equal(numberToArabicWords(0), "صفر");
  assert.equal(numberToArabicWords(1), "واحد");
  assert.equal(numberToArabicWords(9), "تسعة");
  assert.equal(numberToArabicWords(10), "عشرة");
  assert.equal(numberToArabicWords(11), "أحد عشر");
  assert.equal(numberToArabicWords(19), "تسعة عشر");
  assert.equal(numberToArabicWords(21), "واحد وعشرون");
  assert.equal(numberToArabicWords(90), "تسعون");
});

test("numberToArabicWords handles the hundreds", () => {
  assert.equal(numberToArabicWords(100), "مائة");
  assert.equal(numberToArabicWords(200), "مائتان");
  assert.equal(numberToArabicWords(900), "تسعمائة");
  assert.equal(numberToArabicWords(1250), "ألف ومائتان وخمسون");
});

test("the thousands group follows Arabic agreement", () => {
  assert.equal(numberToArabicWords(1000), "ألف");
  assert.equal(numberToArabicWords(2000), "ألفان");
  assert.equal(numberToArabicWords(3000), "ثلاثة آلاف");
  assert.equal(numberToArabicWords(10000), "عشرة آلاف");
  assert.equal(numberToArabicWords(11000), "أحد عشر ألفاً");
  assert.equal(numberToArabicWords(200000), "مائتان ألف");
});

test("millions and billions", () => {
  assert.equal(numberToArabicWords(1_000_000), "مليون");
  assert.equal(numberToArabicWords(2_000_000), "مليونان");
  assert.equal(numberToArabicWords(3_000_000), "ثلاثة ملايين");
  assert.equal(numberToArabicWords(1_500_000), "مليون وخمسمائة ألف");
  assert.equal(numberToArabicWords(1_000_000_000), "مليار");
  assert.equal(
    numberToArabicWords(1_234_567),
    "مليون ومائتان وأربعة وثلاثون ألف وخمسمائة وسبعة وستون",
  );
});

test("negative and fractional amounts", () => {
  assert.equal(numberToArabicWords(-15), "سالب خمسة عشر");
  assert.equal(numberToArabicWords(12.6), "ثلاثة عشر");
});

test("currencyToWords agrees the currency with the amount", () => {
  assert.equal(currencyToWords(0), "صفر جنيه مصري");
  assert.equal(currencyToWords(1), "جنيه مصري واحد");
  assert.equal(currencyToWords(2), "جنيهان مصريان");
  assert.equal(currencyToWords(3), "ثلاثة جنيهات مصرية");
  assert.equal(currencyToWords(11), "أحد عشر جنيهاً مصرياً");
  assert.equal(currencyToWords(1500), "ألف وخمسمائة جنيه مصري");
  assert.equal(currencyToWords(100000), "مائة ألف جنيه مصري");
  assert.equal(currencyToWords(250, "USD"), "مائتان وخمسون دولاراً أمريكياً");
});

test("an unknown currency code returns undefined", () => {
  assert.equal(currencyToWords(10, "XYZ"), undefined);
  assert.ok(Object.keys(CURRENCY_WORDS).includes("EGP"));
});
