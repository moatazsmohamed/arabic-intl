import assert from "node:assert/strict";
import { test } from "node:test";
import { PHONE_PLANS, formatPhone, isMobile, normalizePhone } from "../src/index.js";

test("normalizePhone keeps one canonical E.164 value", () => {
  assert.equal(normalizePhone("01012345678"), "+201012345678");
  assert.equal(normalizePhone("00201012345678"), "+201012345678");
  assert.equal(normalizePhone("+20 101 234 5678"), "+201012345678");
  assert.equal(normalizePhone("0101 234 5678"), "+201012345678");
  assert.equal(normalizePhone("0512345678", "SA"), "+966512345678");
  assert.equal(normalizePhone(""), "");
});

test("formatPhone writes the number the way the country writes it", () => {
  assert.equal(formatPhone("01012345678"), "0101 234 5678");
  assert.equal(formatPhone("01012345678", { style: "international" }), "+20 101 234 5678");
  assert.equal(formatPhone("01012345678", { style: "compact" }), "+201012345678");
  assert.equal(formatPhone("+966512345678", { country: "SA" }), "0512 345 678");
  assert.equal(formatPhone("+966512345678", { country: "SA", style: "international" }), "+966 51 234 5678");
  assert.equal(formatPhone("+96550123456", { country: "KW" }), "5012 3456");
  assert.equal(formatPhone("+971501234567", { country: "AE" }), "050 123 4567");
});

test("formatPhone survives input that is already formatted", () => {
  assert.equal(formatPhone("+20 (101) 234-5678"), "0101 234 5678");
  assert.equal(formatPhone("0101 234 5678", { style: "international" }), "+20 101 234 5678");
});

test("isMobile reads the country's mobile pattern", () => {
  assert.equal(isMobile("01012345678"), true);
  assert.equal(isMobile("0101 234 5678"), true);
  assert.equal(isMobile("0223456789"), false);
  assert.equal(isMobile("0512345678", "SA"), true);
  assert.equal(isMobile("021234567", "SA"), false);
});

test("every plan has a usable example", () => {
  for (const [code, plan] of Object.entries(PHONE_PLANS)) {
    assert.ok(plan.code.length >= 2, code);
    assert.ok(plan.nationalGroups.length > 0, code);
    assert.equal(isMobile(plan.example, code), true, `${code} example should be a mobile`);
    assert.ok(formatPhone(plan.example, { country: code }).length > 0, code);
  }
});
