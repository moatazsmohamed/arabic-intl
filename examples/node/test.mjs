import assert from "node:assert/strict";
import { test } from "node:test";
import { renderInvoice, invoice } from "./index.mjs";
import { createFormatter } from "arabic-intl";

const f = createFormatter({ timeZone: "Africa/Cairo", currency: "EGP" });

test("the invoice prints the amount in figures and in words", () => {
  const text = renderInvoice();
  assert.ok(text.includes(f.currency(invoice.total)), "figures");
  assert.ok(text.includes("ألف وخمسمائة جنيه مصري وخمسة وسبعون قرشاً"), "tafqit");
});

test("the invoice shows the due date in both calendars", () => {
  const text = renderInvoice();
  assert.ok(text.includes(f.date("2026-12-17")), "gregorian");
  assert.ok(text.includes(f.hijri("2026-12-17")), "hijri");
});

test("the customer's phone is written the way Egyptians write it", () => {
  assert.ok(renderInvoice().includes("0101 234 5678"));
});

test("every line is real output, not a placeholder", () => {
  const text = renderInvoice();
  assert.ok(!text.includes("NaN"));
  assert.ok(!text.includes("Invalid"));
  assert.ok(!text.includes("undefined"));
});
