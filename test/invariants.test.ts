import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addDays, addMonths, daysBetween, endOfMonth, isISODate, parseISODate, toISODate,
  toArabicDigits, toLatinDigits, normalizeArabic, formatPhone, normalizePhone, isMobile, PHONE_PLANS,
} from "../src/index.js";

// Exhaustive, deterministic fixtures: no random seeds, locale snapshots or new dependencies.
test("calendar-day arithmetic is reversible across leap years and year boundaries", () => {
  for (const day of ["1900-02-28", "2000-02-29", "2024-02-29", "2026-12-31", "2100-02-28"]) {
    assert.ok(isISODate(day), day);
    assert.equal(toISODate(parseISODate(day)), day);
    for (const offset of [-366, -31, -1, 0, 1, 31, 366]) {
      const shifted = addDays(day, offset);
      assert.ok(isISODate(shifted), shifted);
      assert.equal(daysBetween(day, shifted), offset);
      assert.equal(addDays(shifted, -offset), day);
    }
  }
  assert.equal(addMonths("1900-01-31", 1), "1900-02-28");
  assert.equal(addMonths("2000-01-31", 1), "2000-02-29");
  assert.equal(endOfMonth("2100-02-01"), "2100-02-28");
});

test("digit conversion preserves non-digits and round-trips ASCII input", () => {
  for (const input of ["", "0123456789", "-123.45%", "السعر 450 EGP", "2026-02-28", "\u{1F680} 42"]) {
    assert.equal(toLatinDigits(toArabicDigits(input)), input);
    assert.equal(toArabicDigits(toArabicDigits(input)), toArabicDigits(input));
  }
});

test("Arabic normalization is idempotent across option combinations", () => {
  for (const input of ["مُحَمَّد", "إبراهيم آمنة", "ٱلْعَرَبِيَّة", "مـُوسَى", "اللغة 123", "Hello!"]) {
    for (const options of [{}, { diacritics: false }, { tatweel: false }, { alef: false, ya: false }, { taMarbuta: true }]) {
      const once = normalizeArabic(input, options);
      assert.equal(normalizeArabic(once, options), once, input);
    }
  }
});

test("every supported phone plan round-trips national, international and compact displays", () => {
  for (const [country, plan] of Object.entries(PHONE_PLANS)) {
    const canonical = normalizePhone(plan.example, country);
    assert.match(canonical, /^\+\d+$/, country);
    assert.ok(canonical.startsWith(`+${plan.code}`), country);
    for (const style of ["national", "international", "compact"] as const) {
      const display = formatPhone(canonical, { country, style });
      assert.equal(normalizePhone(display, country), canonical, `${country}/${style}`);
      assert.equal(isMobile(display, country), true, `${country}/${style}`);
    }
  }
});
