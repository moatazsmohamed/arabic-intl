// Compare the last public release with the candidate packed locally, without
// installing either into the repository or running a package lifecycle script.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const npmPath = process.env.npm_execpath;
assert.ok(npmPath, "Run with npm run test:compat");
const npm = (args, cwd) => execFileSync(process.execPath, [npmPath, ...args], {
  cwd, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"],
});
const root = mkdtempSync(join(tmpdir(), "arabic-intl-compat-"));
const baseline = join(root, "published");
const candidate = join(root, "candidate");
const installFlags = ["--ignore-scripts", "--no-audit", "--no-fund"];

const exercise = `
  const f = api.createFormatter({locale: "ar-EG", timeZone: "Africa/Cairo", numbering: "latn"});
  console.log(JSON.stringify({
    exports: Object.keys(api).sort(),
    number: f.number(1234.567, 2), compact: f.compact(12500), percent: f.percent(0.425),
    delta: f.delta(-0.125), currency: f.currency(1500.75, "EGP"), bytes: f.bytes(1536),
    calendar: f.date("2024-02-29"), instant: f.dateTime("2026-12-06T22:30:00Z"),
    relative: f.relative("2026-12-03T12:00:00Z", "2026-12-06T12:00:00Z"),
    hijri: f.hijri("2026-12-17T00:00:00Z"), ordinal: f.ordinal(21),
    range: f.range(1000,5000), dateRange: f.dateRange("2026-12-03","2026-12-05"),
    duration: f.durationWords(200), separators: f.separators(), page: f.page(3,12),
    tafqit: api.currencyToWords(1500.75,"EGP",{fractions:true}),
    numberWords: api.numberToArabicWords(1250), normalization: api.normalizeArabic("مُحَمَّد أحمد"),
    sorting: api.sortArabic(["ملف 10","ملف 2"]), bidi: api.bidiIsolate("12 GB"),
    digits: api.toLatinDigits(api.toArabicDigits("2026-12-06")),
    phone: api.formatPhone("01012345678"), monthNames: api.monthNames({calendar:"hijri"}),
    leapDay: api.addMonths("2024-01-31",1), timezone: api.zonedToUtc("2026-12-06","09:30","Africa/Cairo").toISOString(),
  }));
`;
function sample(cwd, esm) {
  const importLine = esm ? 'import * as api from "arabic-intl";' : 'const api = require("arabic-intl");';
  const output = execFileSync(process.execPath, [
    esm ? "--input-type=module" : "--input-type=commonjs", "-e", importLine + exercise,
  ], { cwd, encoding: "utf8" });
  return JSON.parse(output);
}

try {
  for (const dir of [baseline, candidate]) {
    mkdirSync(dir);
    writeFileSync(join(dir, "package.json"), JSON.stringify({ private: true, type: "module" }));
  }
  const [pack] = JSON.parse(npm(["pack", "--json", "--pack-destination", root], process.cwd()));
  assert.ok(pack?.filename, "Unable to create candidate tarball");
  npm(["install", ...installFlags, "arabic-intl@0.3.0"], baseline);
  npm(["install", "--offline", ...installFlags, join(root, pack.filename)], candidate);
  const publishedESM = sample(baseline, true);
  const publishedCJS = sample(baseline, false);
  const candidateESM = sample(candidate, true);
  const candidateCJS = sample(candidate, false);
  assert.deepEqual(candidateESM, publishedESM, "Candidate ESM differs from npm 0.3.0");
  assert.deepEqual(candidateCJS, publishedCJS, "Candidate CJS differs from npm 0.3.0");
  assert.deepEqual(candidateCJS, candidateESM, "Candidate ESM and CJS differ");
  console.log(`Compatibility passed: ${candidateESM.exports.length} root exports and ${Object.keys(candidateESM).length - 1} representative outputs in ESM/CommonJS vs npm 0.3.0.`);
} finally {
  rmSync(root, { recursive: true, force: true });
}
