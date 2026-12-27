// Verify the actual candidate tarball, not merely the already-published version.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const npmPath = process.env.npm_execpath;
assert.ok(npmPath, "Run this check with npm run test:package");
const npm = (args, cwd) => execFileSync(process.execPath, [npmPath, ...args], {
  cwd, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"],
});
const temp = mkdtempSync(join(tmpdir(), "arabic-intl-package-"));
try {
  const packed = JSON.parse(npm(["pack", "--json", "--pack-destination", temp], process.cwd()));
  const entry = packed[0];
  assert.ok(entry?.filename, "npm pack did not return a tarball filename");
  const tarball = join(temp, entry.filename);
  writeFileSync(join(temp, "package.json"), JSON.stringify({ private: true, type: "module" }));
  npm(["install", "--offline", "--ignore-scripts", "--no-audit", "--no-fund", tarball], temp);

  const node = (args) => execFileSync(process.execPath, args, { cwd: temp, encoding: "utf8" });
  node(["--input-type=module", "-e", [
    'import assert from "node:assert/strict";',
    'import { createFormatter } from "arabic-intl";',
    'import { lintCode } from "arabic-intl/rtl-lint";',
    'assert.equal(createFormatter({locale:"en-GB",timeZone:"UTC"}).number(1234, 0), "1,234");',
    'assert.equal(lintCode("<div class=text-left>").some(i => i.rule === "tailwind-physical"), true);',
  ].join("\n")]);
  node(["--input-type=commonjs", "-e", [
    'const assert = require("node:assert/strict");',
    'const { createFormatter } = require("arabic-intl");',
    'assert.equal(createFormatter({locale:"en-GB",timeZone:"UTC"}).number(1234, 0), "1,234");',
  ].join("\n")]);

  // Check TypeScript declaration resolution as an actual external consumer,
  // including NodeNext's distinct ESM and CommonJS root entry points.
  writeFileSync(join(temp, "consumer.mts"), [
    'import { createFormatter, type Formatter } from "arabic-intl";',
    'import { lintCode, type RtlIssue } from "arabic-intl/rtl-lint";',
    'const formatter: Formatter = createFormatter({timeZone:"UTC"});',
    'const issues: RtlIssue[] = lintCode("<div class=text-left>");',
    'const formatted: string = formatter.number(42);',
    'export { issues, formatted };',
  ].join("\n"));
  writeFileSync(join(temp, "consumer.cts"), [
    'import root = require("arabic-intl");',
    'const formatter: root.Formatter = root.createFormatter({timeZone:"UTC"});',
    'export const formatted: string = formatter.number(42);',
  ].join("\n"));
  const tsc = fileURLToPath(new URL("../node_modules/typescript/bin/tsc", import.meta.url));
  node([tsc, "--noEmit", "--strict", "--target", "ES2022", "--module", "NodeNext",
    "--moduleResolution", "NodeNext", "consumer.mts", "consumer.cts"]);

  // Typography is an independent candidate subpath, not part of the root API.
  node(["--input-type=module", "-e", [
    'import assert from "node:assert/strict";',
    'import { graphemeLength, truncateGraphemes, isolateInlineText } from "arabic-intl/typography";',
    'assert.equal(graphemeLength("مُحَمَّد"),4);',
    'assert.equal(truncateGraphemes("مُحَمَّد",3),"مُحَ…");',
    'assert.equal(isolateInlineText("CPU","ltr"),"\\u2066CPU\\u2069");',
  ].join("\n")]);
  node(["--input-type=commonjs", "-e", [
    'const assert = require("node:assert/strict");',
    'const { analyzeArabicLatinText, splitGraphemes } = require("arabic-intl/typography");',
    'assert.equal(analyzeArabicLatinText("عربي CPU").mixedArabicLatin,true);',
    'assert.deepEqual(splitGraphemes("👩🏽‍💻🇪🇬"),["👩🏽‍💻","🇪🇬"]);',
  ].join("\n")]);
  writeFileSync(join(temp, "consumer-typography.mts"), [
    'import { analyzeArabicLatinText, type ArabicLatinAnalysis } from "arabic-intl/typography";',
    'export const result: ArabicLatinAnalysis = analyzeArabicLatinText("عربي CPU");',
  ].join("\n"));
  writeFileSync(join(temp, "consumer-typography.cts"), [
    'import typography = require("arabic-intl/typography");',
    'export const result: typography.ArabicLatinDirection = typography.analyzeArabicLatinText("عربي").firstDirection;',
  ].join("\n"));
  node([tsc, "--noEmit", "--strict", "--target", "ES2022", "--module", "NodeNext",
    "--moduleResolution", "NodeNext", "consumer-typography.mts", "consumer-typography.cts"]);
  console.log("Typography candidate: ESM, CommonJS and TypeScript consumer declarations passed.");

  const cli = join(temp, "node_modules", "arabic-intl", "rtl-lint", "bin", "rtl-lint.mjs");
  writeFileSync(join(temp, "clean.html"), '<html lang="ar" dir="rtl"><div class="text-start"></div></html>');
  writeFileSync(join(temp, "broken.html"), '<html lang="ar" dir="rtl"><div class="text-left"></div></html>');
  const good = spawnSync(process.execPath, [cli, "--json", "clean.html"], { cwd: temp, encoding: "utf8" });
  // npm must resolve the installed bin name too, not just a direct source path.
  const bin = spawnSync(process.execPath, [npmPath, "exec", "--offline", "--", "rtl-lint", "--json", "clean.html"], { cwd: temp, encoding: "utf8" });
  assert.equal(bin.status, 0, bin.stderr);
  assert.deepEqual(JSON.parse(bin.stdout)[0].issues, []);
  const bad = spawnSync(process.execPath, [cli, "--json", "broken.html"], { cwd: temp, encoding: "utf8" });
  assert.equal(good.status, 0, good.stderr);
  assert.deepEqual(JSON.parse(good.stdout)[0].issues, []);
  assert.equal(bad.status, 1, bad.stderr);
  assert.ok(JSON.parse(bad.stdout)[0].issues.some((issue) => issue.rule === "tailwind-physical"));
  console.log("Candidate package smoke: ESM, CommonJS, TypeScript consumer types, RTL-lint subpath and installed CLI passed.");
} finally {
  rmSync(temp, { recursive: true, force: true });
}
