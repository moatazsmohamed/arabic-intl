/**
 * The component is written as JSX, so the test compiles it with esbuild first and then
 * renders it with react-dom/server. That keeps the example a real component without
 * adding a bundler config to the repository.
 */

import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

// Inside the example folder, so the bundle resolves ./node_modules like the app does.
const out = join(process.cwd(), ".tmp-test");
await mkdir(out, { recursive: true });
const bundle = join(out, "InvoiceCard.mjs");

await build({
  entryPoints: ["src/InvoiceCard.jsx"],
  outfile: bundle,
  bundle: true,
  format: "esm",
  jsx: "automatic",
  external: ["react", "react-dom", "react/jsx-runtime", "arabic-intl"],
  logLevel: "silent",
});

const { InvoiceCard } = await import(pathToFileURL(bundle).href);
const { createElement } = await import("react");
const { renderToStaticMarkup } = await import("react-dom/server");

const props = {
  customer: "مريم عبد الرحمن",
  phone: "01012345678",
  total: 1500.75,
  dueDate: "2026-12-17",
  items: [
    { name: "اشتراك شهري", amount: 1200 },
    { name: "دعم فني", amount: 300.75 },
  ],
};

const html = renderToStaticMarkup(createElement(InvoiceCard, props));

test("the card renders the Arabic address and the local phone", () => {
  assert.match(html, /أهلاً بكِ يا مريم عبد الرحمن/);
  assert.match(html, /0101 234 5678/);
});

test("the card renders the amount in figures and in words", () => {
  assert.match(html, /1,500\.75/);
  assert.match(html, /ألف وخمسمائة جنيه مصري وخمسة وسبعون قرشاً/);
});

test("the card renders both calendars and the relative date", () => {
  assert.match(html, /17 ديسمبر 2026/);
  assert.match(html, /رجب 1448/);
  assert.match(html, /خلال 5 أيام/);
});

test("the markup is valid and carries no placeholder text", () => {
  assert.ok(html.startsWith("<section"));
  assert.ok(!html.includes("NaN"));
  assert.ok(!html.includes("undefined"));
});

await rm(out, { recursive: true, force: true });
