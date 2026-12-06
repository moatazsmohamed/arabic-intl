import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addDays,
  addMonths,
  assertTimeZone,
  daysBetween,
  endOfMonth,
  isISODate,
  isWeekend,
  isoDateInTz,
  parseISODate,
  startOfMonth,
  startOfWeek,
  timeInTz,
  todayISO,
  toISODate,
  weekdayOf,
  zonedToUtc,
} from "../src/index.js";

test("ISO dates round-trip and stay on the same calendar day", () => {
  assert.equal(toISODate(parseISODate("2026-12-06")), "2026-12-06");
  assert.equal(toISODate(parseISODate("2024-02-29")), "2024-02-29");
  assert.equal(parseISODate("2026-12-06").toISOString(), "2026-12-06T00:00:00.000Z");
});

test("isISODate rejects impossible days and loose input", () => {
  assert.equal(isISODate("2026-12-06"), true);
  assert.equal(isISODate("2024-02-29"), true);
  assert.equal(isISODate("2026-02-30"), false);
  assert.equal(isISODate("2026-12-6"), false);
  assert.equal(isISODate("06/12/2026"), false);
});

test("addDays and addMonths clamp instead of overflowing", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2026-03-01", -1), "2026-02-28");
  assert.equal(addMonths("2026-01-31", 1), "2026-02-28");
  assert.equal(addMonths("2024-01-31", 1), "2024-02-29");
  assert.equal(addMonths("2026-12-15", -12), "2025-12-15");
});

test("daysBetween counts whole calendar days", () => {
  assert.equal(daysBetween("2026-12-06", "2027-01-01"), 26);
  assert.equal(daysBetween("2027-01-01", "2026-12-06"), -26);
  assert.equal(daysBetween("2026-12-06", "2026-12-06"), 0);
});

test("weeks start on Saturday by default", () => {
  // 2026-12-06 is a Sunday.
  assert.equal(weekdayOf("2026-12-06"), 0);
  assert.equal(startOfWeek("2026-12-06"), "2026-12-05");
  assert.equal(startOfWeek("2026-12-05"), "2026-12-05");
  assert.equal(startOfWeek("2026-12-06", 1), "2026-11-30");
});

test("month boundaries handle leap years", () => {
  assert.equal(startOfMonth("2026-12-06"), "2026-12-01");
  assert.equal(endOfMonth("2026-12-06"), "2026-12-31");
  assert.equal(endOfMonth("2024-02-10"), "2024-02-29");
  assert.equal(endOfMonth("2026-02-10"), "2026-02-28");
});

test("the weekend is Friday and Saturday by default", () => {
  assert.equal(isWeekend("2026-12-04"), true); // Friday
  assert.equal(isWeekend("2026-12-05"), true); // Saturday
  assert.equal(isWeekend("2026-12-06"), false); // Sunday
  assert.equal(isWeekend("2026-12-06", [0, 6]), true);
});

test("an instant maps to the calendar day it falls on in a timezone", () => {
  const lateNight = new Date("2026-12-06T22:30:00Z");
  assert.equal(isoDateInTz(lateNight, "Africa/Cairo"), "2026-12-07");
  assert.equal(isoDateInTz(lateNight, "UTC"), "2026-12-06");
  assert.equal(isoDateInTz(lateNight, "America/New_York"), "2026-12-06");
  assert.equal(todayISO("Africa/Cairo", lateNight), "2026-12-07");
});

test("wall-clock time in a timezone converts back to an instant", () => {
  // Cairo is UTC+2 in winter and UTC+3 under DST.
  assert.equal(zonedToUtc("2026-12-06", "09:30", "Africa/Cairo").toISOString(), "2026-12-06T07:30:00.000Z");
  assert.equal(zonedToUtc("2026-07-06", "09:30", "Africa/Cairo").toISOString(), "2026-07-06T06:30:00.000Z");
  assert.equal(zonedToUtc("2026-12-06", "00:00", "UTC").toISOString(), "2026-12-06T00:00:00.000Z");
  assert.equal(timeInTz(new Date("2026-12-06T07:30:00Z"), "Africa/Cairo"), "09:30");
});

test("bad input fails loudly instead of shifting silently", () => {
  assert.throws(() => assertTimeZone("Mars/Olympus"), RangeError);
  assert.throws(() => zonedToUtc("06/12/2026", "09:30", "UTC"), RangeError);
  assert.throws(() => zonedToUtc("2026-12-06", "9:30", "UTC"), RangeError);
});
