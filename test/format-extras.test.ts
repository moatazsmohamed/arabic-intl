import assert from "node:assert/strict";
import { test } from "node:test";
import { createFormatter } from "../src/index.js";

const formatter = createFormatter({ timeZone: "Africa/Cairo" });
const feminine = createFormatter({ timeZone: "Africa/Cairo", gender: "female" });

test("ordinal covers the units, the teens and the compounds", () => {
  assert.equal(formatter.ordinal(1), "الأول");
  assert.equal(formatter.ordinal(2), "الثاني");
  assert.equal(formatter.ordinal(3), "الثالث");
  assert.equal(formatter.ordinal(10), "العاشر");
  assert.equal(formatter.ordinal(11), "الحادي عشر");
  assert.equal(formatter.ordinal(19), "التاسع عشر");
  assert.equal(formatter.ordinal(20), "العشرون");
  assert.equal(formatter.ordinal(21), "الحادي والعشرون");
  assert.equal(formatter.ordinal(99), "التاسع والتسعون");
});

test("ordinal covers the hundreds and falls back to the number beyond them", () => {
  assert.equal(formatter.ordinal(100), "المائة");
  assert.equal(formatter.ordinal(200), "المائتان");
  assert.equal(formatter.ordinal(101), "المائة والحادي");
  assert.equal(formatter.ordinal(1000), "الألف");
  assert.equal(formatter.ordinal(1500), formatter.number(1500));
  assert.equal(formatter.ordinal(Number.NaN), "—");
});

test("durationWords uses the right plural for each part", () => {
  assert.equal(formatter.durationWords(45), "45 دقيقة");
  assert.equal(formatter.durationWords(60), "ساعة واحدة");
  assert.equal(formatter.durationWords(120), "ساعتان");
  assert.equal(formatter.durationWords(200), "3 ساعات و20 دقيقة");
  assert.equal(formatter.durationWords(1440), "24 ساعة");
  assert.equal(formatter.durationWords(0), "0 دقيقة");
  assert.equal(formatter.durationWords(null), "0 دقيقة");
});

test("list joins with the Arabic conjunction and disjunction", () => {
  assert.equal(formatter.list(["أحمد", "مريم", "علي"]), "أحمد ومريم وعلي");
  assert.equal(formatter.list(["أحمد", "مريم"], { type: "disjunction" }), "أحمد أو مريم");
  assert.equal(formatter.list(["ملف"]), "ملف");
});

test("address follows the formatter's gender", () => {
  assert.equal(formatter.address("معتز"), "أهلاً بك يا معتز");
  assert.equal(feminine.address("مريم"), "أهلاً بكِ يا مريم");
  assert.equal(formatter.address(), "أهلاً بك");
});

test("currencyWords writes the tafqit line", () => {
  assert.equal(formatter.currencyWords(1500), "ألف وخمسمائة جنيه مصري");
  assert.equal(formatter.currencyWords(2), "جنيهان مصريان");
  assert.equal(formatter.currencyWords(250, "USD"), "مائتان وخمسون دولاراً أمريكياً");
});

test("hijri renders in the formatter's timezone and numbering", () => {
  assert.match(formatter.hijri("2026-12-17T00:00:00Z"), /^\d{1,2} رجب 1448 هـ$/);
  const arabicDigits = createFormatter({ timeZone: "Africa/Cairo", numbering: "arab" });
  assert.match(arabicDigits.hijri("2026-12-17T00:00:00Z"), /^[٠-٩]{1,2} رجب ١٤٤٨ هـ$/);
  assert.match(formatter.hijri("2026-12-17T00:00:00Z", "short"), /^\d{1,2}\/7\/1448$/);
});
