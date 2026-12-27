// Verify the actual candidate tarball, not merely the already-published version.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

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

  const cli = join(temp, "node_modules", "arabic-intl", "rtl-lint", "bin", "rtl-lint.mjs");
  writeFileSync(join(temp, "clean.html"), '<html lang="ar" dir="rtl"><div class="text-start"></div></html>');
  writeFileSync(join(temp, "broken.html"), '<html lang="ar" dir="rtl"><div class="text-left"></div></html>');
  const good = spawnSync(process.execPath, [cli, "--json", "clean.html"], { cwd: temp, encoding: "utf8" });
  const bad = spawnSync(process.execPath, [cli, "--json", "broken.html"], { cwd: temp, encoding: "utf8" });
  assert.equal(good.status, 0, good.stderr);
  assert.deepEqual(JSON.parse(good.stdout)[0].issues, []);
  assert.equal(bad.status, 1, bad.stderr);
  assert.ok(JSON.parse(bad.stdout)[0].issues.some((issue) => issue.rule === "tailwind-physical"));
  console.log("Candidate package smoke: ESM, CommonJS, RTL-lint subpath and CLI passed.");
} finally {
  rmSync(temp, { recursive: true, force: true });
}
