import assert from "node:assert/strict";
import { test } from "node:test";
import { createFormatter } from "../src/index.js";
import { parseLocalizedDecimal, parseLocalizedNumber, parseLocalizedPercent } from "../src/input.js";

test("strict decimal parses all three digit sets, signs, grouping and decimal places", () => {
  const cases = [
    ["١٬٢٣٤٫٥٠", "1234.50"], ["۱٬۲۳۴٫۵۰", "1234.50"], ["1,234.50", "1234.50"],
    ["+٠٠١٢٫٣", "12.3"], ["−٠٫٠", "-0.0"], ["٫٥", "0.5"],
    ["\u061c−١٬٢٣٤٫٥\u200f", "-1234.5"], ["  42  ", "42"],
    ["001٢۳.00", "123.00"], ["-0", "-0"],
  ];
  for (const [raw, normalized] of cases) assert.deepEqual(parseLocalizedDecimal(raw!), {ok: true, normalized}, raw);
});
test("preserves arbitrary decimal precision as a string and forbids unsafe number magnitudes", () => {
  assert.deepEqual(parseLocalizedDecimal("9007199254740993.000000000000001"),
    {ok: true, normalized: "9007199254740993.000000000000001"});
  assert.deepEqual(parseLocalizedNumber("9007199254740993"), {ok: false, error: "out-of-range"});
  assert.deepEqual(parseLocalizedNumber("١٢٣٫٤٥"), {ok: true, value: 123.45, normalized: "123.45"});
  assert.deepEqual(parseLocalizedNumber("0." + "0".repeat(400) + "1"), {ok: false, error: "out-of-range"});
  const signedZero = parseLocalizedNumber("-٠");
  assert.ok(signedZero.ok && Object.is(signedZero.value, -0));
});
test("ambiguous, malformed and unsupported inputs return explicit errors", () => {
  for (const raw of ["", "   ", "\u200f"]) assert.deepEqual(parseLocalizedDecimal(raw), {ok: false, error: "empty"});
  for (const raw of ["1e3", "12 USD", "12ج.م", "NaN", "Infinity", "12 34", "1\u202e2", "1\u061c2", "--2", "42.", "1.2.3", ".", "+", "-"]) {
    assert.deepEqual(parseLocalizedDecimal(raw), {ok: false,error:"invalid"}, raw);
  }
  for (const raw of ["١,٢٣٤٫٥","1٬234.5","١٬٢٣٤,٥"]) {
    assert.deepEqual(parseLocalizedDecimal(raw), {ok:false,error:"mixed-separators"}, raw);
  }
  for (const raw of ["1,23","1234,567","1,,234","٬١٢٣","1,234,56"]) {
    assert.deepEqual(parseLocalizedDecimal(raw), {ok:false,error:"invalid-grouping"}, raw);
  }
  assert.deepEqual(parseLocalizedDecimal("9".repeat(1025)), {ok:false,error:"too-long"});
});
test("percent requires a suffix and returns the same ratio unit as formatting", () => {
  assert.deepEqual(parseLocalizedPercent("٤٢٫٥٪\u061c"), {ok:true,value:0.425,normalized:"42.5"});
  assert.deepEqual(parseLocalizedPercent("−12.5%"), {ok:true,value:-0.125,normalized:"-12.5"});
  assert.deepEqual(parseLocalizedPercent("0"), {ok:false,error:"missing-percent"});
  assert.deepEqual(parseLocalizedPercent("%"), {ok:false,error:"empty"});
  assert.deepEqual(parseLocalizedPercent("%50"), {ok:false,error:"missing-percent"});
  assert.deepEqual(parseLocalizedPercent("50%%"), {ok:false,error:"invalid"});
});
test("actual formatter round-trips both supported numbering systems with finite fixed decimals", () => {
  for (const numbering of ["latn","arab"] as const) {
    const f = createFormatter({locale:"ar-EG", numbering, timeZone:"UTC"});
    for (const value of [-1234.5, -12.25, 0, 1234.5, 999999.99]) {
      const parsed = parseLocalizedNumber(f.number(value, 2));
      assert.ok(parsed.ok, JSON.stringify(parsed));
      assert.equal(parsed.value, value);
    }
    const percent = parseLocalizedPercent(f.percent(0.425, 1));
    assert.ok(percent.ok);
    assert.equal(percent.value, 0.425);
  }
});
