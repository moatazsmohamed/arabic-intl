/**
 * A small benchmark for the functions an app calls in a render loop.
 *
 * Run it with `npm run bench` (it builds first). Each case runs for a fixed slice of
 * time, so the numbers compare fairly on the same machine; absolute values will differ
 * between machines, so read the shape, not the digits.
 */

import { cpus } from "node:os";
import {
  arabicPlural,
  currencyToWords,
  createFormatter,
  formatPhone,
  normalizeArabic,
  numberToArabicWords,
  sortArabic,
} from "../dist/esm/index.js";

const formatter = createFormatter({ timeZone: "Africa/Cairo" });
const forms = { one: "يوم", two: "يومان", few: "أيام", many: "يوماً", other: "يوم" };
const words = ["زيد", "أحمد", "باسم", "مصطفى", "خالد"];

const cases = [
  ["number()", () => formatter.number(1234.567)],
  ["number(value, 2)", () => formatter.number(1234.567, 2)],
  ["compact()", () => formatter.compact(12500)],
  ["percent()", () => formatter.percent(0.425)],
  ["currency()", () => formatter.currency(1500)],
  ["date()", () => formatter.date("2026-12-06")],
  ["dateTime()", () => formatter.dateTime("2026-12-06T22:30:00Z")],
  ["relative()", () => formatter.relative("2026-12-03T12:00:00Z", "2026-12-06T12:00:00Z")],
  ["hijri()", () => formatter.hijri("2026-12-17T00:00:00Z")],
  ["ordinal()", () => formatter.ordinal(21)],
  ["durationWords()", () => formatter.durationWords(200)],
  ["arabicPlural()", () => arabicPlural(3, forms)],
  ["numberToArabicWords()", () => numberToArabicWords(1234567)],
  ["currencyToWords()", () => currencyToWords(1500.75, "EGP", { fractions: true })],
  ["formatPhone()", () => formatPhone("01012345678")],
  ["normalizeArabic()", () => normalizeArabic("مُحَمَّد أحمد")],
  ["sortArabic(5)", () => sortArabic(words)],
];

function boundedInteger(name, fallback, max) {
  const value = Number(process.env[name] ?? fallback);
  if (!Number.isSafeInteger(value) || value < 1 || value > max) {
    throw new RangeError(`${name} must be an integer from 1 to ${max}`);
  }
  return value;
}

const WARMUP_MS = boundedInteger("BENCH_WARMUP_MS", 200, 10000);
const MEASURE_MS = boundedInteger("BENCH_MEASURE_MS", 600, 30000);
const SAMPLE_COUNT = boundedInteger("BENCH_SAMPLES", 3, 20);

function measure(fn) {
  const end = process.hrtime.bigint() + BigInt(WARMUP_MS) * 1_000_000n;
  while (process.hrtime.bigint() < end) fn();

  let ops = 0;
  const start = process.hrtime.bigint();
  const deadline = start + BigInt(MEASURE_MS) * 1_000_000n;
  let now = start;
  while (now < deadline) {
    for (let i = 0; i < 100; i += 1) fn();
    ops += 100;
    now = process.hrtime.bigint();
  }
  const elapsedNs = Number(now - start);
  return { ops, opsPerSecond: (ops / elapsedNs) * 1e9, nsPerOp: elapsedNs / ops };
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

const results = cases.map(([name, fn]) => {
  const samples = Array.from({ length: SAMPLE_COUNT }, () => measure(fn));
  return {
    name,
    samples,
    medianNsPerOp: median(samples.map((s) => s.nsPerOp)),
    medianOpsPerSecond: median(samples.map((s) => s.opsPerSecond)),
    minNsPerOp: Math.min(...samples.map((s) => s.nsPerOp)),
    maxNsPerOp: Math.max(...samples.map((s) => s.nsPerOp)),
  };
});

const report = {
  schemaVersion: 1,
  environment: {
    node: process.version,
    v8: process.versions.v8,
    icu: process.versions.icu,
    platform: process.platform,
    arch: process.arch,
    cpu: cpus()[0]?.model ?? "unknown",
  },
  config: { warmupMs: WARMUP_MS, measureMs: MEASURE_MS, samples: SAMPLE_COUNT },
  cases: results,
};

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(report, null, 2));
} else {
  const format = (value) => value >= 1_000_000
    ? `${(value / 1_000_000).toFixed(2)}M`
    : value >= 1000 ? `${Math.round(value / 1000)}k` : Math.round(value).toString();
  console.log(`arabic-intl benchmark · node ${process.version} · ${process.platform}/${process.arch} · ICU ${process.versions.icu}`);
  console.log(`${SAMPLE_COUNT} samples; ${WARMUP_MS}ms warmup and ${MEASURE_MS}ms measurement per sample`);
  console.log("case".padEnd(26) + "median ops/s".padStart(15) + "median ns/op".padStart(15));
  console.log("-".repeat(56));
  for (const { name, medianOpsPerSecond, medianNsPerOp } of results) {
    console.log(name.padEnd(26) + format(medianOpsPerSecond).padStart(15) + Math.round(medianNsPerOp).toString().padStart(15));
  }
}
