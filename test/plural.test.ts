import assert from "node:assert/strict";
import { test } from "node:test";
import { arabicPlural, arabicPluralCategory } from "../src/index.js";

const days = { one: "يوم", two: "يومان", few: "أيام", many: "يوماً", other: "يوم" };

test("Arabic plural categories follow CLDR", () => {
  assert.equal(arabicPluralCategory(0), "zero");
  assert.equal(arabicPluralCategory(1), "one");
  assert.equal(arabicPluralCategory(2), "two");
  assert.equal(arabicPluralCategory(3), "few");
  assert.equal(arabicPluralCategory(10), "few");
  assert.equal(arabicPluralCategory(11), "many");
  assert.equal(arabicPluralCategory(99), "many");
  assert.equal(arabicPluralCategory(100), "other");
  assert.equal(arabicPluralCategory(103), "few");
  assert.equal(arabicPluralCategory(1.5), "other");
});

test("arabicPlural picks the right form", () => {
  assert.equal(arabicPlural(2, days), "يومان");
  assert.equal(arabicPlural(5, days), "أيام");
  assert.equal(arabicPlural(15, days), "يوماً");
  assert.equal(arabicPlural(100, days), "يوم");
  assert.equal(arabicPlural(-3, days), "أيام");
});

test("a missing zero form falls back to other", () => {
  assert.equal(arabicPlural(0, days), "يوم");
  assert.equal(arabicPlural(0, { ...days, zero: "لا أيام" }), "لا أيام");
});
