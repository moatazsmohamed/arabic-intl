import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const lock = JSON.parse(readFileSync(new URL("../package-lock.json", import.meta.url), "utf8"));
const tag = process.argv[2];

assert.match(pkg.version, /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/, "Invalid package version");
assert.equal(lock.version, pkg.version, "Lockfile version must match package.json");
assert.equal(lock.packages?.[""]?.version, pkg.version, "Lockfile root version must match package.json");
if (tag !== undefined) assert.equal(tag, `v${pkg.version}`, "Tag must match package.json");

const lines = readFileSync(new URL("../CHANGELOG.md", import.meta.url), "utf8").split(/\r?\n/);
const prefix = `## [${pkg.version}]`;
const start = lines.findIndex(line => line === prefix || line.startsWith(prefix + " - "));
assert.ok(start >= 0, `CHANGELOG.md has no section for ${pkg.version}`);
const rest = lines.slice(start + 1);
const end = rest.findIndex(line => line.startsWith("## "));
const notes = (end < 0 ? rest : rest.slice(0, end)).join("\n").trim();
assert.ok(notes, `CHANGELOG.md has empty release notes for ${pkg.version}`);
process.stdout.write(notes + "\n");
