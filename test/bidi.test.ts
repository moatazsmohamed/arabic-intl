import assert from "node:assert/strict";
import { test } from "node:test";
import { bidiIsolate, hasBidiConflict, stripBidiMarks } from "../src/index.js";

const FSI = "\u2068";
const LRI = "\u2066";
const RLI = "\u2067";
const PDI = "\u2069";

test("bidiIsolate wraps a run in an isolate", () => {
  assert.equal(bidiIsolate("12 GB"), `${FSI}12 GB${PDI}`);
  assert.equal(bidiIsolate("12 GB", "ltr"), `${LRI}12 GB${PDI}`);
  assert.equal(bidiIsolate("ملف", "rtl"), `${RLI}ملف${PDI}`);
});

test("bidiIsolate keeps the inner text untouched", () => {
  const inner = "1,500 ج.م.‏";
  assert.ok(bidiIsolate(inner).includes(inner));
});

test("stripBidiMarks removes the invisible control characters", () => {
  assert.equal(stripBidiMarks(`أضف\u200F 12\u200E ملف`), "أضف 12 ملف");
  assert.equal(stripBidiMarks(`${FSI}ملف${PDI}`), "ملف");
  assert.equal(stripBidiMarks("نص عادي"), "نص عادي");
});

test("hasBidiConflict spots Arabic mixed with Latin or ASCII digits", () => {
  assert.equal(hasBidiConflict("أضف 12 ملف"), true);
  assert.equal(hasBidiConflict("افتح GitHub الآن"), true);
  assert.equal(hasBidiConflict("ملف عربي"), false);
  assert.equal(hasBidiConflict("Add 12 files"), false);
});
