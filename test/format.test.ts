import assert from "node:assert/strict";
import { test } from "node:test";
import { createFormatter } from "../src/index.js";

const ar = createFormatter({ timeZone: "Africa/Cairo" });
const en = createFormatter({ locale: "en-GB", timeZone: "Africa/Cairo" });
const arabicDigits = /[٠-٩]/;

test("Latin digits are the default, even in an Arabic locale", () => {
  assert.equal(arabicDigits.test(ar.number(1234.5)), false);
  assert.match(ar.number(1234.5), /1.234|1,234/);
  assert.equal(en.number(1234.5), "1,234.5");
  assert.equal(en.number(1234.567, 2), "1,234.57");
});

test("numbering can be switched to Arabic-Indic digits", () => {
  const arab = createFormatter({ numbering: "arab" });
  assert.match(arab.number(2026, 0), arabicDigits);
  assert.equal(arab.intlLocale, "ar-EG-u-nu-arab");
});

test("percent takes a ratio and delta keeps a real minus sign", () => {
  assert.equal(en.percent(0.425), "42.5%");
  assert.equal(en.delta(-0.12), "\u221212%");
  assert.equal(en.delta(0.12), "+12%");
  assert.equal(en.delta(0), "0%");
});

test("currency falls back to a plain number for unknown codes", () => {
  assert.match(en.currency(1500, "EGP"), /EGP/);
  assert.match(en.currency(1500, "NOTACODE"), /NOTACODE/);
});

test("bytes use binary units and never lose sub-kilobyte values", () => {
  assert.equal(en.bytes(512), "512 B");
  assert.equal(en.bytes(1536), "1.5 KB");
  assert.equal(en.bytes(5 * 1024 * 1024), "5 MB");
  assert.equal(en.bytes(0), "0 B");
});

test("calendar days render in UTC and keep their day", () => {
  assert.equal(en.date("2026-12-06"), "6 December 2026");
  assert.equal(en.date("2026-12-06", "short"), "6 Dec 2026");
  // Older ICU data omits the comma after the weekday ("Sunday 6 December 2026"),
  // so assert the parts we own and let the CLDR punctuation vary.
  assert.match(en.date("2026-12-06", "long"), /^Sunday,? 6 December 2026$/);
  assert.match(ar.date("2026-12-06"), /ديسمبر/);
  assert.match(ar.date("2026-12-06"), /2026/);
  assert.equal(arabicDigits.test(ar.date("2026-12-06")), false);
  assert.equal(en.date("2026-13-01"), "\u2014");
  assert.match(ar.monthLabel("2026-12-06"), /ديسمبر/);
  assert.match(ar.weekday("2026-12-06"), /أحد/);
});

test("instants render in the formatter's timezone", () => {
  const instant = "2026-12-06T22:30:00Z"; // 00:30 on 7 December in Cairo
  assert.match(en.dateTime(instant), /^7 Dec/);
  assert.equal(en.time(instant), "00:30");
  assert.equal(ar.today(new Date(instant)), "2026-12-07");
});

test("relative time uses Arabic forms, dual included", () => {
  const now = new Date("2026-12-06T12:00:00Z");
  assert.match(en.relative("2026-12-03T12:00:00Z", now), /3 days ago/);
  assert.match(ar.relative("2026-12-03T12:00:00Z", now), /أيام/);
  assert.match(ar.relative("2026-12-04T12:00:00Z", now), /يومين|يومان|أمس/);
  assert.match(ar.relative("2026-12-07T12:00:00Z", now), /غد|يوم/);
});

test("durations, clocks and greetings", () => {
  assert.equal(ar.duration(200), "3س 20د");
  assert.equal(ar.duration(45), "45د");
  assert.equal(ar.duration(120), "2س");
  assert.equal(ar.clock(200000), "00:03:20");
  assert.equal(ar.greeting(new Date("2026-12-06T06:00:00Z")), "صباح الخير");
  assert.equal(ar.greeting(new Date("2026-12-06T12:00:00Z")), "نهارك سعيد");
  assert.equal(ar.greeting(new Date("2026-12-06T17:00:00Z")), "مساء الخير");
});

test("formatter date helpers follow the configured week", () => {
  assert.equal(ar.startOfWeek("2026-12-06"), "2026-12-05");
  assert.equal(ar.isWeekend("2026-12-05"), true);
  assert.equal(createFormatter({ weekStartsOn: 1 }).startOfWeek("2026-12-06"), "2026-11-30");
  assert.equal(createFormatter({ weekend: [0, 6] }).isWeekend("2026-12-06"), true);
});

test("invalid values return a placeholder instead of NaN", () => {
  assert.equal(ar.number(Number.NaN), "\u2014");
  assert.equal(ar.date("nope"), "\u2014");
  assert.equal(ar.dateTime("nope"), "\u2014");
});
