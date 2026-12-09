import assert from "node:assert/strict";
import { test } from "node:test";
import { containsArabic, initials, slugify, toArabicDigits, toLatinDigits } from "../src/index.js";

test("initials work in Arabic and English", () => {
  assert.equal(initials("Moataz Mohamed"), "MM");
  assert.equal(initials("معتز محمد"), "مم");
  assert.equal(initials("Moataz"), "MO");
  assert.equal(initials("  "), "\u2014");
  assert.equal(initials(null), "\u2014");
});

test("slugify keeps Arabic letters", () => {
  assert.equal(slugify("مرحبا بالعالم Hello!"), "مرحبا-بالعالم-hello");
  assert.equal(slugify("  Next.js 16  "), "next-js-16");
  assert.equal(slugify("!!!"), "");
  assert.equal(slugify("a".repeat(80), 10), "a".repeat(10));
});

test("digit conversion both ways", () => {
  assert.equal(toArabicDigits("2026-12-06"), "٢٠٢٦-١٢-٠٦");
  assert.equal(toLatinDigits("٢٠٢٦"), "2026");
  assert.equal(toLatinDigits(toArabicDigits("1500")), "1500");
});

test("containsArabic detects Arabic letters only", () => {
  assert.equal(containsArabic("معتز"), true);
  assert.equal(containsArabic("Moataz 2026"), false);
});
