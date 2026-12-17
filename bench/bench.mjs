/**
 * A small benchmark for the functions an app calls in a render loop.
 *
 * Run it with `npm run bench` (it builds first). Each case runs for a fixed slice of
 * time, so the numbers compare fairly on the same machine; absolute values will differ
 * between machines, so read the shape, not the digits.
 */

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

const WARMUP_MS = 200;
const MEASURE_MS = 600;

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

const format = (value) =>
  value >= 1_000_000 ? `${(value / 1_000_000).toFixed(2)}M` : `${Math.round(value / 1000)}k`;

console.log(`arabic-intl benchmark · node ${process.version} · ${process.platform}/${process.arch}`);
console.log("");
console.log("case".padEnd(26) + "ops/sec".padStart(12) + "ns/op".padStart(12));
console.log("-".repeat(50));

for (const [name, fn] of cases) {
  const { opsPerSecond, nsPerOp } = measure(fn);
  console.log(name.padEnd(26) + format(opsPerSecond).padStart(12) + Math.round(nsPerOp).toString().padStart(12));
}
