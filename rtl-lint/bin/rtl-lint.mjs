#!/usr/bin/env node
// rtl-lint CLI — scan files for RTL mistakes. Exit 1 when errors are found.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, extname } from "node:path";
import { lintCode, fixCode, scoreIssues } from "../src/index.mjs";
import { writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const fix = args.includes("--fix");
const json = args.includes("--json");
const targets = args.filter((a) => !a.startsWith("--"));
if (!targets.length) {
  console.log("Usage: rtl-lint [--fix] [--json] <file-or-dir...>");
  process.exit(2);
}
const EXTS = new Set([".css", ".scss", ".html", ".tsx", ".jsx", ".ts", ".js", ".vue", ".svelte"]);
function collect(p) {
  const st = statSync(p);
  if (st.isFile()) return [p];
  return readdirSync(p).flatMap((n) => {
    if (n === "node_modules" || n.startsWith(".")) return [];
    const f = join(p, n);
    return statSync(f).isDirectory() ? collect(f) : EXTS.has(extname(f)) ? [f] : [];
  });
}
let totalErrors = 0, totalWarns = 0;
const report = [];
for (const file of targets.flatMap(collect)) {
  let code = readFileSync(file, "utf8");
  if (fix) {
    const r = fixCode(code);
    if (r.applied.length) { writeFileSync(file, r.code); code = r.code; if (!json) console.log(`fixed ${file}: ${r.applied.join(", ")}`); }
  }
  const issues = lintCode(code);
  totalErrors += issues.filter((i) => i.severity === "error").length;
  totalWarns += issues.filter((i) => i.severity === "warn").length;
  report.push({ file, score: scoreIssues(issues), issues });
  if (!json && issues.length) {
    console.log(`\n${file}  score ${scoreIssues(issues)}/100`);
    for (const i of issues) console.log(`  ${i.severity === "error" ? "⛔" : "⚠️"} ${i.line}: [${i.rule}] ${i.snippet}\n     → ${i.fix}`);
  }
}
if (json) console.log(JSON.stringify(report, null, 2));
else console.log(`\nrtl-lint: ${totalErrors} errors, ${totalWarns} warnings in ${report.length} file(s)`);
process.exit(totalErrors ? 1 : 0);
