import assert from "node:assert/strict";
import { test } from "node:test";
import { hijriDate, hijriParts } from "../src/index.js";

const reference = "2026-12-17T00:00:00Z";

test("hijriParts reads the Umm al-Qura date", () => {
  const parts = hijriParts(reference, { timeZone: "Africa/Cairo" });
  assert.ok(parts);
  assert.equal(parts.year, 1448);
  assert.equal(parts.month, 7);
  assert.equal(parts.monthName, "رجب");
  assert.ok(parts.day >= 1 && parts.day <= 30);
});

test("hijriParts returns undefined for an unparseable value", () => {
  assert.equal(hijriParts("not a date"), undefined);
});

test("hijriDate writes the long form without a thousands separator", () => {
  const text = hijriDate(reference, { timeZone: "Africa/Cairo" });
  assert.match(text, /^\d{1,2} رجب 1448 هـ$/);
});

test("hijriDate short form is day/month/year", () => {
  assert.match(hijriDate(reference, { timeZone: "Africa/Cairo", style: "short" }), /^\d{1,2}\/7\/1448$/);
});

test("hijriDate can use Arabic-Indic digits", () => {
  const text = hijriDate(reference, { timeZone: "Africa/Cairo", numbering: "arab" });
  assert.match(text, /^[٠-٩]{1,2} رجب ١٤٤٨ هـ$/);
});

test("the timezone decides which Hijri day an instant falls on", () => {
  // 22:30 UTC is already the next day in Cairo (UTC+2).
  const late = "2026-12-17T22:30:00Z";
  const cairo = hijriParts(late, { timeZone: "Africa/Cairo" });
  const utc = hijriParts(late, { timeZone: "UTC" });
  assert.ok(cairo && utc);
  assert.equal(cairo.day, utc.day + 1);
});
