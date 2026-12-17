import assert from "node:assert/strict";
import { test } from "node:test";
import { arabicCollator, compareArabic, normalizeArabic, sortArabic } from "../src/index.js";

test("normalizeArabic folds tashkeel and the alef variants", () => {
  assert.equal(normalizeArabic("مُحَمَّد"), "محمد");
  assert.equal(normalizeArabic("أحمد"), "احمد");
  assert.equal(normalizeArabic("إبراهيم"), "ابراهيم");
  assert.equal(normalizeArabic("آمنة"), "امنة");
});

test("normalizeArabic folds alef maqsura, and ta marbuta only when asked", () => {
  assert.equal(normalizeArabic("مصطفى"), "مصطفي");
  assert.equal(normalizeArabic("مدرسة"), "مدرسة");
  assert.equal(normalizeArabic("مدرسة", { taMarbuta: true }), "مدرسه");
});

test("normalizeArabic can keep the diacritics", () => {
  assert.equal(normalizeArabic("مُحَمَّد", { diacritics: false }), "مُحَمَّد");
  assert.equal(normalizeArabic("مُحَمَّد", { diacritics: false, alef: false, ya: false }), "مُحَمَّد");
});

test("compareArabic treats the alef variants as one letter", () => {
  assert.equal(compareArabic("أحمد", "احمد"), 0);
  assert.equal(compareArabic("محمد", "مُحَمَّد"), 0);
  assert.ok(compareArabic("أحمد", "باسم") < 0);
});

test("sortArabic orders Arabic words and numbers the way a reader expects", () => {
  assert.deepEqual(sortArabic(["زيد", "أحمد", "باسم"]), ["أحمد", "باسم", "زيد"]);
  assert.deepEqual(sortArabic(["ملف 10", "ملف 2", "ملف 1"]), ["ملف 1", "ملف 2", "ملف 10"]);
});

test("sortArabic does not mutate its input", () => {
  const input = ["ب", "أ"];
  const sorted = sortArabic(input);
  assert.deepEqual(input, ["ب", "أ"]);
  assert.deepEqual(sorted, ["أ", "ب"]);
});

test("arabicCollator exposes a compare that folds the same way", () => {
  const collator = arabicCollator();
  assert.equal(collator.compare("أحمد", "احمد"), 0);
  assert.ok(collator.compare("ألف", "باء") < 0);
});
