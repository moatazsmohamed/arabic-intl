import assert from "node:assert/strict";
import { test } from "node:test";
import { createFormatter } from "../src/index.js";

const f = createFormatter({ timeZone: "Africa/Cairo" });

test("range writes a numeric range with the locale separators", () => {
  assert.equal(f.range(1000, 5000), "1,000–5,000");
  assert.equal(f.range(0.5, 0.75, 2), "0.50–0.75");
  assert.equal(f.range(Number.NaN, 5), "—");
});

test("dateRange elides what both ends share", () => {
  assert.equal(f.dateRange("2026-12-03", "2026-12-05"), "من 3 إلى 5 ديسمبر 2026");
  assert.equal(f.dateRange("2026-11-30", "2026-12-02"), "من 30 نوفمبر إلى 2 ديسمبر 2026");
  assert.equal(f.dateRange("2026-12-30", "2027-01-02"), "من 30 ديسمبر 2026 إلى 2 يناير 2027");
  assert.equal(f.dateRange("2026-12-03", "bad"), "—");
});

test("dateRange of a single day still reads as a range", () => {
  assert.equal(f.dateRange("2026-12-03", "2026-12-03"), "من 3 إلى 3 ديسمبر 2026");
});

test("page labels a page counter", () => {
  assert.equal(f.page(3, 12), "صفحة 3 من 12");
  assert.equal(f.page(1, 1), "صفحة 1 من 1");
  assert.equal(f.page(Number.NaN, 1), "—");
});

test("separators follow the digit set", () => {
  assert.deepEqual(f.separators(), { group: ",", decimal: "." });
  const arabic = createFormatter({ numbering: "arab" });
  assert.deepEqual(arabic.separators(), { group: "٬", decimal: "٫" });
});

test("the formatter's phone uses its country", () => {
  const egypt = createFormatter({ country: "EG" });
  const saudi = createFormatter({ country: "SA" });
  assert.equal(egypt.phone("01012345678"), "0101 234 5678");
  assert.equal(saudi.phone("0512345678"), "0512 345 678");
  assert.equal(saudi.phone("0512345678", { style: "international" }), "+966 51 234 5678");
});

test("currencyWords can add the fraction", () => {
  assert.equal(f.currencyWords(1500.75, "EGP", { fractions: true }), "ألف وخمسمائة جنيه مصري وخمسة وسبعون قرشاً");
  assert.equal(f.currencyWords(12.25, "SAR", { fractions: true }), "اثنا عشر ريالاً سعودياً وخمسة وعشرون هللة");
  assert.equal(f.currencyWords(0.5, "KWD", { fractions: true }), "صفر دينار كويتي وخمسمائة فلس");
  assert.equal(f.currencyWords(1500.75), "ألف وخمسمائة جنيه مصري");
});
