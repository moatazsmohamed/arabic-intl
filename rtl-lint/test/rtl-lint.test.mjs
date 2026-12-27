import { test } from "node:test";
import assert from "node:assert/strict";
import { lintCode, fixCode, scoreIssues, SAMPLE_BAD } from "../src/index.mjs";

const ids = (code) => lintCode(code).map((i) => i.rule);

test("sample bad code triggers the core rules", () => {
  const got = ids(SAMPLE_BAD);
  for (const r of ["missing-dir", "physical-margin", "letter-spacing-arabic", "tailwind-physical", "number-inside-arabic", "physical-float", "ltr-input-missing-dir"])
    assert.ok(got.includes(r), `expected ${r} in ${got}`);
});

test("clean logical CSS passes", () => {
  assert.deepEqual(ids('<html lang="ar" dir="rtl"><div class="ms-4 ps-6 text-start" style="margin-inline-start:16px;letter-spacing:0">مرحبًا <bdi>01035712862</bdi></div>'), []);
});

test("autofix converts physical to logical", () => {
  const { code, applied } = fixCode(".a{margin-left:8px;padding-right:4px;text-align:left;letter-spacing:2px;border-left:1px solid #000}");
  assert.match(code, /margin-inline-start:8px/);
  assert.match(code, /padding-inline-end:4px/);
  assert.match(code, /text-align:start/);
  assert.match(code, /letter-spacing: 0/);
  assert.match(code, /border-inline-start/);
  assert.ok(applied.length >= 4);
  assert.equal(lintCode(code).filter((i) => i.autofixable).length, 0);
});

test("score drops with errors", () => {
  assert.equal(scoreIssues([]), 100);
  assert.ok(scoreIssues(lintCode(SAMPLE_BAD)) < 50);
});

test("rule filter works", () => {
  const only = lintCode(SAMPLE_BAD, { rules: ["physical-margin"] });
  assert.ok(only.every((i) => i.rule === "physical-margin" || i.rule === "missing-dir" || i.rule === "number-inside-arabic" || i.rule === "ltr-input-missing-dir"));
});

test("tailwind position and space-x flagged", () => {
  assert.ok(ids('<div class="left-4 space-x-2">').includes("tailwind-physical-position"));
  assert.ok(ids('<div class="space-x-2">').includes("tailwind-physical"));
});


test("bare and variant-prefixed physical Tailwind utilities are caught", () => {
  for (const utility of ["text-left", "text-right", "border-l", "rounded-r", "md:text-right", "hover:border-r-2"]) {
    assert.ok(ids(`<div class="${utility}">`).includes("tailwind-physical"), utility);
  }
  for (const utility of ["text-start", "border-s", "rounded-e", "text-leftish", "border-lateral"]) {
    assert.ok(!ids(`<div class="${utility}">`).includes("tailwind-physical"), utility);
  }
});
