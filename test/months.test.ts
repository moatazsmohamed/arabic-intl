import assert from "node:assert/strict";
import { test } from "node:test";
import { GREGORIAN_MONTHS, HIJRI_MONTHS, createFormatter, monthName, monthNames } from "../src/index.js";

test("monthName covers the twelve Gregorian months", () => {
  assert.equal(monthName(1), "يناير");
  assert.equal(monthName(12), "ديسمبر");
  assert.equal(monthNames().length, 12);
  assert.deepEqual(monthNames(), [...GREGORIAN_MONTHS]);
});

test("monthName covers the twelve Hijri months", () => {
  assert.equal(monthName(1, { calendar: "hijri" }), "محرم");
  assert.equal(monthName(9, { calendar: "hijri" }), "رمضان");
  assert.equal(monthName(12, { calendar: "hijri" }), "ذو الحجة");
  assert.deepEqual(monthNames({ calendar: "hijri" }), [...HIJRI_MONTHS]);
});

test("monthName rejects a month outside 1-12", () => {
  assert.equal(monthName(0), undefined);
  assert.equal(monthName(13), undefined);
  assert.equal(monthName(1.5), undefined);
});

test("the formatter exposes monthName for both calendars", () => {
  const f = createFormatter({ timeZone: "Africa/Cairo" });
  assert.equal(f.monthName(1), "يناير");
  assert.equal(f.monthName(9, "hijri"), "رمضان");
  assert.equal(f.monthName(13), "—");
});

test("the Gregorian names match what the formatter prints for a date", () => {
  const f = createFormatter({ timeZone: "Africa/Cairo" });
  assert.equal(f.date("2026-12-06"), `6 ${monthName(12)} 2026`);
});
