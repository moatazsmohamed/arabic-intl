<!-- project-profile-20261227 -->
# ع · arabic-intl

**Arabic by design. Intl by foundation.**

A dependency-free TypeScript toolkit for Arabic-first numbers, currencies, dates, durations, number-to-words and bidirectional text. The browser playground makes locale-sensitive behavior inspectable, while separate RTL tooling helps developers review directionality in their own projects.

[Package on npm](https://www.npmjs.com/package/arabic-intl) · [Interactive playground](https://moatazsmohamed.github.io/arabic-intl/) · [Changelog](CHANGELOG.md)

- **Runtime:** native Intl, ESM and CommonJS.
- **Engineering:** typed APIs, automated locale and edge-case checks, documented release workflow.
- **Discover:** [Playground source](docs/index.html) · [RTL lint documentation](rtl-lint/README.md).

The repository may contain changes not yet published to npm; use the package registry for the installed release version.

---

# arabic-intl

[![npm version](https://img.shields.io/npm/v/arabic-intl)](https://www.npmjs.com/package/arabic-intl)
[![npm downloads](https://img.shields.io/npm/dm/arabic-intl)](https://www.npmjs.com/package/arabic-intl)
[![CI](https://github.com/moatazsmohamed/arabic-intl/actions/workflows/ci.yml/badge.svg)](https://github.com/moatazsmohamed/arabic-intl/actions/workflows/ci.yml)
[![provenance](https://img.shields.io/badge/provenance-signed%20on%20GitHub%20Actions-blue)](https://www.npmjs.com/package/arabic-intl)
[![license](https://img.shields.io/npm/l/arabic-intl)](./LICENSE)

Arabic-first formatting, dates, numbers in words, Hijri, sorting and bidi, built on the
platform `Intl` API. Zero dependencies, fully typed, ships ESM and CommonJS.

**[جرّب الدوال في المتصفح](https://moatazsmohamed.github.io/arabic-intl/)** · [العربية](#العربية)

```bash
npm install arabic-intl
```

## Why this exists

Every Arabic app I shipped ran into the same problems, and each one has a small correct
answer that is easy to get wrong.

**Digits.** Arabic UI reads better with Latin digits: tabular figures line up in a
dashboard, and Arabic-Indic digits inside a chart axis look broken. But the digit set is
not something you want to remember at 40 call sites, so the formatter sets it once and
every method follows. `numbering: "arab"` switches it back when a design calls for it.

**A calendar day is not an instant.** `new Date("2026-12-06")` is UTC midnight, and the
moment a formatter applies a local timezone it can render as the 5th. Server timestamps
have the opposite problem: they are instants and must be rendered in the app's timezone.
This package keeps the two apart, so a plain date stays the same date everywhere and a
timestamp lands on the right day.

**Arabic has six plural forms.** `count === 1 ? "يوم" : "أيام"` is the classic bug. Two
wants "يومان", three wants "أيام", eleven wants "يوماً". `arabicPlural` applies the CLDR
categories, and `durationWords` and `currencyToWords` use them for you.

The code was extracted from two of my own production apps (Madar, an Arabic
team-operations platform, and Social Intelligence, a bilingual analytics dashboard), then
generalised, typed and tested.

## Quick start

```ts
import { createFormatter } from "arabic-intl";

const f = createFormatter({ timeZone: "Africa/Cairo" });

f.number(1234.5);                                  // "1,234.5"
f.compact(12500);                                  // "12.5 ألف"
f.percent(0.425);                                  // "42.5%"
f.currency(1500);                                  // "1,500.00 ج.م.‏"
f.bytes(1536);                                     // "1.5 KB"

f.date("2026-12-06");                              // "6 ديسمبر 2026"
f.date("2026-12-06", "long");                      // "الأحد، 6 ديسمبر 2026"
f.dateTime("2026-12-06T22:30:00Z");                // "7 ديسمبر، 12:30 ص"
f.relative("2026-12-03T12:00:00Z");                // "قبل 3 أيام"
f.hijri("2026-12-17T00:00:00Z");                   // "8 رجب 1448 هـ"

f.duration(200);                                   // "3س 20د"
f.durationWords(200);                              // "3 ساعات و20 دقيقة"
f.ordinal(21);                                     // "الحادي والعشرون"
f.currencyWords(1500);                             // "ألف وخمسمائة جنيه مصري"
f.list(["أحمد", "مريم", "علي"]);                    // "أحمد ومريم وعلي"

f.today();                                         // "2026-12-06" in Cairo, not in UTC
f.startOfWeek("2026-12-06");                       // "2026-12-05" (weeks start on Saturday)
f.isWeekend("2026-12-04");                         // true (Friday)
```

## `createFormatter(options)`

| option | default | meaning |
| --- | --- | --- |
| `locale` | `"ar-EG"` | BCP 47 locale used for all output. |
| `numbering` | `"latn"` | `"latn"` for 0-9, `"arab"` for ٠-٩. |
| `timeZone` | runtime timezone | IANA zone used for instants. Validated when the formatter is created. |
| `currency` | `"EGP"` | Default for `currency()` and `currencyWords()`. |
| `weekStartsOn` | `6` (Saturday) | First day of the week for `startOfWeek()`. |
| `weekend` | `[5, 6]` (Fri, Sat) | Weekend days for `isWeekend()`. |
| `gender` | `"neutral"` | Who the copy addresses: `"male"`, `"female"` or `"neutral"`. |

Pass any other locale to get the same API in another language:

```ts
const en = createFormatter({ locale: "en-GB", timeZone: "Africa/Cairo" });
en.number(1234.5);                   // "1,234.5"
en.date("2026-12-06");               // "6 December 2026"
en.relative("2026-12-03T12:00:00Z"); // "3 days ago"
```

## Formatter methods

| method | Arabic (ar-EG) | English (en-GB) |
| --- | --- | --- |
| `number(1234.567, 2)` | `1,234.57` | `1,234.57` |
| `compact(12500)` | `12.5 ألف` | `12.5k` |
| `percent(0.425)` | `42.5%` | `42.5%` |
| `delta(-0.12)` | `−12%` | `−12%` |
| `currency(1500, "USD")` | `1,500.00 US$` | `US$1,500.00` |
| `currencyWords(1500)` | `ألف وخمسمائة جنيه مصري` | — |
| `bytes(1536)` | `1.5 KB` | `1.5 KB` |
| `date("2026-12-06")` | `6 ديسمبر 2026` | `6 December 2026` |
| `dayMonth("2026-12-06")` | `6 ديسمبر` | `6 Dec` |
| `monthLabel("2026-12-06")` | `ديسمبر 2026` | `December 2026` |
| `weekday("2026-12-06")` | `الأحد` | `Sun` |
| `dateTime("2026-12-06T22:30:00Z")` | `7 ديسمبر، 12:30 ص` | `7 Dec, 00:30` |
| `time("2026-12-06T22:30:00Z")` | `12:30 ص` | `00:30` |
| `relative("2026-12-05T12:00:00Z")` | `أمس` | `yesterday` |
| `hijri("2026-12-17T00:00:00Z")` | `8 رجب 1448 هـ` | `8 Rajab 1448 AH` |
| `monthName(12)` | `ديسمبر` | `December` |
| `range(1000, 5000)` | `1,000–5,000` | `1,000–5,000` |
| `dateRange("2026-12-03", "2026-12-05")` | `من 3 إلى 5 ديسمبر 2026` | — |
| `page(3, 12)` | `صفحة 3 من 12` | — |
| `separators()` | `,` and `.` | `,` and `.` |
| `phone("01012345678")` | `0101 234 5678` | — |
| `duration(200)` | `3س 20د` | `3س 20د` |
| `durationWords(200)` | `3 ساعات و20 دقيقة` | — |
| `ordinal(21)` | `الحادي والعشرون` | — |
| `list(["أحمد", "مريم", "علي"])` | `أحمد ومريم وعلي` | `أحمد, مريم and علي` |
| `clock(200000)` | `00:03:20` | `00:03:20` |
| `greeting()` | `صباح الخير` / `نهارك سعيد` / `مساء الخير` | Arabic only |
| `address("مريم")` | `أهلاً بكِ يا مريم` (with `gender: "female"`) | — |
| `today()` | `2026-12-06` | `2026-12-06` |

Notes:

- `percent()` takes a ratio: `0.425` is 42.5%.
- `delta()` uses a real minus sign (−) rather than a hyphen, so a column of numbers
  aligns.
- `duration()` takes minutes and returns the short Arabic labels; `durationWords()` takes
  the same minutes and returns words with the right plural.
- `ordinal()` covers 1-999 (الأول … التسعمائة) and returns the plain number beyond that.
- Every method returns `—` for input it cannot format instead of `NaN` or `Invalid Date`.

## Numbers in words (تفقيط)

```ts
import { numberToArabicWords, currencyToWords } from "arabic-intl";

numberToArabicWords(1250);        // "ألف ومائتان وخمسون"
numberToArabicWords(11000);       // "أحد عشر ألفاً"
numberToArabicWords(1_234_567);   // "مليون ومائتان وأربعة وثلاثون ألف وخمسمائة وسبعة وستون"

currencyToWords(1500);            // "ألف وخمسمائة جنيه مصري"
currencyToWords(2);               // "جنيهان مصريان"
currencyToWords(250, "USD");      // "مائتان وخمسون دولاراً أمريكياً"
```

`currencyToWords` knows EGP, USD, GBP, EUR, CHF, TRY, SAR, AED, KWD, BHD, OMR, QAR, JOD,
IQD, LYD, SDG, SYP, LBP, MAD, TND and DZD, and agrees the currency noun with the amount
(جنيه، جنيهان، جنيهات، جنيهاً). For anything else, pass your own forms to `currencyForm`.

With `{ fractions: true }` the smaller unit follows the amount, which is what an invoice
footer needs:

```ts
currencyToWords(1500.75, "EGP", { fractions: true });
// "ألف وخمسمائة جنيه مصري وخمسة وسبعون قرشاً"
currencyToWords(0.5, "KWD", { fractions: true });
// "صفر دينار كويتي وخمسمائة فلس"
```

## Hijri dates

```ts
import { hijriDate, hijriParts } from "arabic-intl";

hijriParts("2026-12-17T00:00:00Z", { timeZone: "Africa/Cairo" });
// { year: 1448, month: 7, day: 8, monthName: "رجب" }

hijriDate("2026-12-17T00:00:00Z", { timeZone: "Africa/Cairo" });          // "8 رجب 1448 هـ"
hijriDate("2026-12-17T00:00:00Z", { style: "short" });                    // "8/7/1448"
hijriDate("2026-12-17T00:00:00Z", { numbering: "arab" });                 // "٨ رجب ١٤٤٨ هـ"
```

Umm al-Qura (`islamic-umalqura`) is the calendar Egypt, Saudi Arabia and the Gulf use for
civil dates. The parts are numbers, so you can compare or store them; the formatter's
`hijri()` uses its own timezone and digit setting.

## Phone numbers

A number is stored once (E.164) and shown the way its country writes it. The plans cover
EG, SA, AE, KW, QA, BH, OM, JO, IQ, MA, TN, DZ, LY and SD.

```ts
import { formatPhone, normalizePhone, isMobile, PHONE_PLANS } from "arabic-intl";

formatPhone("01012345678");                              // "0101 234 5678"
formatPhone("01012345678", { style: "international" });  // "+20 101 234 5678"
formatPhone("01012345678", { style: "compact" });        // "+201012345678"
formatPhone("+966512345678", { country: "SA" });         // "0512 345 678"
formatPhone("+96550123456", { country: "KW" });          // "5012 3456"

normalizePhone("0020 101 234 5678");  // "+201012345678"
isMobile("01012345678");              // true
isMobile("0223456789");               // false — a landline
```

`formatPhone` also takes input that is already formatted, with brackets, dashes or
spaces. `PHONE_PLANS` is exported if you need the country code or the pattern yourself.

## Month names

```ts
import { monthName, monthNames } from "arabic-intl";

monthName(12);                            // "ديسمبر"
monthName(9, { calendar: "hijri" });      // "رمضان"
monthNames({ calendar: "hijri" });        // ["محرم", "صفر", …] — twelve names for a select
```

The formatter has the same call: `f.monthName(1)`, `f.monthName(9, "hijri")`.

## Ranges, page labels and separators

```ts
f.range(1000, 5000);                          // "1,000–5,000"
f.dateRange("2026-12-03", "2026-12-05");      // "من 3 إلى 5 ديسمبر 2026"
f.dateRange("2026-12-30", "2027-01-02");      // "من 30 ديسمبر 2026 إلى 2 يناير 2027"
f.page(3, 12);                                // "صفحة 3 من 12"
f.separators();                               // { group: ",", decimal: "." }
```

`dateRange` drops what both ends share, the way a report writes a period. `separators()`
returns the characters the locale actually uses, which is what a text field needs when it
accepts a typed amount.

## Calendar-day helpers

A `YYYY-MM-DD` string is a day, not an instant. These functions never move it across a
timezone:

```ts
import {
  addDays, addMonths, daysBetween, isISODate, isoDateInTz, parseISODate,
  startOfWeek, endOfMonth, todayISO, toISODate, weekdayOf, timeInTz, zonedToUtc,
} from "arabic-intl";

addDays("2026-12-31", 1);           // "2027-01-01"
addMonths("2026-01-31", 1);         // "2026-02-28" (clamped, not overflowed)
daysBetween("2026-12-01", "2026-12-31"); // 30
weekdayOf("2026-12-06");            // 0 (Sunday)
isoDateInTz(new Date(), "Africa/Cairo"); // the day it is in Cairo right now
```

## Text, sorting and bidi

```ts
import {
  initials, slugify, containsArabic, toArabicDigits, toLatinDigits,
  normalizeArabic, sortArabic, compareArabic, arabicCollator,
  bidiIsolate, stripBidiMarks, hasBidiConflict,
} from "arabic-intl";

initials("معتز محمد");               // "مم"
slugify("مرحبا بالعالم Hello!");     // "مرحبا-بالعالم-hello"
toArabicDigits("2026");             // "٢٠٢٦"
toLatinDigits("٢٠٢٦");              // "2026"

normalizeArabic("مُحَمَّد");          // "محمد"  — search-ready skeleton
normalizeArabic("أحمد");            // "احمد"
sortArabic(["ملف 10", "ملف 2"]);     // ["ملف 2", "ملف 10"]
compareArabic("أحمد", "احمد");       // 0

bidiIsolate("12 GB");               // invisible isolate around the run
hasBidiConflict("أضف 12 ملف");       // true — needs an isolate
```

`bidiIsolate` wraps a Latin word, a number or a unit in U+2068 … U+2069 so it cannot
reorder its Arabic neighbours. `hasBidiConflict` tells you when that is needed.

## Typography toolkit (next release — draft)

The proposed `arabic-intl/typography` subpath uses native Unicode segmentation
for Arabic-mark-safe and emoji-safe counts/truncation, recognizes mixed Arabic/Latin
labels, and isolates plain-text inline labels after removing existing bidi controls.
See [typography integration guide](docs/LOCALIZATION_TYPOGRAPHY.md) for examples,
accessibility and limits. These APIs are in the development candidate, not npm 0.4.0.

## Plurals

```ts
import { arabicPlural, arabicPluralCategory } from "arabic-intl";

arabicPluralCategory(3);   // "few"
arabicPlural(3, { one: "يوم", two: "يومان", few: "أيام", many: "يوماً", other: "يوم" }); // "أيام"
```

## Gender in address

```ts
import { createFormatter, gendered, addressGreeting } from "arabic-intl";

const f = createFormatter({ gender: "female" });
f.address("مريم");                                   // "أهلاً بكِ يا مريم"
addressGreeting("معتز", "male");                     // "أهلاً بك يا معتز"
gendered("female", { male: "أنت", female: "أنتِ" }); // "أنتِ"
```

## Browser demo

<https://moatazsmohamed.github.io/arabic-intl/> runs the published package in the page, so
you can type an amount, a date or a count and see what each function returns.

## Examples

Three working projects in [`examples/`](./examples), each installed against the published
package and run in CI:

| example | what it shows | how it is tested |
| --- | --- | --- |
| [`examples/node`](./examples/node) | an invoice printed by a plain Node script | `node --test` |
| [`examples/react`](./examples/react) | a React invoice card, JSX and all | `react-dom/server` render assertions |
| [`examples/next-app`](./examples/next-app) | a Next.js App Router page rendered on the server | `next build` prerenders it |

```bash
cd examples/node && npm install && npm start
```

## Benchmark

```bash
npm run bench
# Machine-readable benchmark with three repeat samples:
npm run build && node bench/bench.mjs --json > benchmark.json
```

A fixed-time benchmark of the calls an app makes in a render loop, on the built package.
It now reports median and per-sample timings, with Node, ICU and CPU metadata. Compare runs on the same machine, not arbitrary CI runners. The following is the historical Node 22 x64 example, not a new measurement:

| case | ops/sec | ns/op |
| --- | --- | --- |
| `number()` | 3.4M | 293 |
| `currency()` | 2.2M | 446 |
| `date()` | 560k | 1786 |
| `relative()` | 1.3M | 761 |
| `hijri()` | 277k | 3606 |
| `numberToArabicWords()` | 6.2M | 162 |
| `currencyToWords()` | 4.2M | 240 |
| `formatPhone()` | 4.1M | 244 |

The `Intl` formatters are cached by a cheap string key instead of a `JSON.stringify` of
an options object, and `hijri()` caches its calendar formatters too: building one costs
about 100µs, so caching took it from 8k to 277k calls a second.

See [quality and adoption](./ADOPTION.md) for reproducible checks, pilot rollouts and how to report real usage without adding tracking to the library.

## RTL-lint (added in 0.4.0)

Install the root package (`npm install arabic-intl@^0.4.0`, once published). The CLI runs on Node 18+ and reports physical CSS/Tailwind properties, Arabic typography and bidi mistakes:

```bash
npx rtl-lint --json src/
```

```js
import { lintCode, fixCode, scoreIssues } from "arabic-intl/rtl-lint";
const issues = lintCode('<div class="text-left">Hello</div>');
```

The linter subpath is ESM; the original formatter root remains ESM/CommonJS. See [rules and CLI](./rtl-lint/README.md). The [RTL Toolkit](./rtl-toolkit) consumes this public API; to build it before 0.4.0 is published, pack the local candidate first:

```bash
npm ci && npm run build
npm pack
cd rtl-toolkit
npm install --no-save --package-lock=false ../arabic-intl-0.4.0.tgz
npm run build
```

## Requirements

Node 18 or newer, or any browser with full ICU (`Intl` with Arabic data). Nothing else:
no dependencies, no polyfills, no build step in your app.

## License

MIT.

---

## العربية

مكتبة عربية أولًا للتنسيق والتواريخ والأرقام بالحروف والتقويم الهجري والترتيب والنصوص
ثنائية الاتجاه، مبنية على `Intl` وحده. بدون أي اعتماديات، مكتوبة بالكامل بـTypeScript،
وتعمل بـESM وCommonJS.

```bash
npm install arabic-intl
```

### ليه المكتبة دي موجودة

- **الأرقام.** واجهات العربية أسهل في القراءة بالأرقام اللاتينية، والأرقام الهندية داخل
  محور رسم بياني أو عمود أرقام تبان مكسورة. بتضبطها مرة واحدة في الـformatter وكل الدوال
  بتتبعها، و`numbering: "arab"` بترجّعها هندية لما التصميم يحتاج كده.
- **اليوم ليس لحظة.** `new Date("2026-12-06")` منتصف ليل UTC، وأول ما تطبّق عليه منطقة
  زمنية ممكن يتعرض كـ5 ديسمبر. الحزمة بتفصل بين الاتنين: التاريخ المجرد يفضل نفس اليوم في
  أي مكان، والـtimestamp بيتعرض في منطقة التطبيق.
- **الجمع العربي ست حالات.** `count === 1 ? "يوم" : "أيام"` هو الغلط الكلاسيكي: ٢ عايز
  «يومان»، و٣ عايز «أيام»، و١١ عايز «يوماً».

### أمثلة سريعة

```ts
import { createFormatter, currencyToWords, sortArabic, normalizeArabic } from "arabic-intl";

const f = createFormatter({ timeZone: "Africa/Cairo" });

f.number(1234.5);                 // "1,234.5"
f.compact(12500);                 // "12.5 ألف"
f.currency(1500);                 // "1,500.00 ج.م.‏"
f.date("2026-12-06");             // "6 ديسمبر 2026"
f.relative("2026-12-03T12:00:00Z"); // "قبل 3 أيام"
f.hijri("2026-12-17T00:00:00Z");  // "8 رجب 1448 هـ"
f.durationWords(200);             // "3 ساعات و20 دقيقة"
f.ordinal(21);                    // "الحادي والعشرون"
f.currencyWords(1500);            // "ألف وخمسمائة جنيه مصري"
f.list(["أحمد", "مريم", "علي"]);   // "أحمد ومريم وعلي"

currencyToWords(2);               // "جنيهان مصريان"
sortArabic(["ملف 10", "ملف 2"]);  // ["ملف 2", "ملف 10"]
normalizeArabic("مُحَمَّد");       // "محمد"
```

### خيارات الـformatter

| الخيار | الافتراضي | المعنى |
| --- | --- | --- |
| `locale` | `"ar-EG"` | اللغة المستخدمة في كل المخرجات. |
| `numbering` | `"latn"` | `"latn"` لأرقام 0-9، و`"arab"` لأرقام ٠-٩. |
| `timeZone` | منطقة التشغيل | المنطقة الزمنية للّحظات، ويتم التحقق منها عند الإنشاء. |
| `currency` | `"EGP"` | العملة الافتراضية لـ`currency()` و`currencyWords()`. |
| `weekStartsOn` | `6` (السبت) | أول يوم في الأسبوع. |
| `weekend` | `[5, 6]` (الجمعة والسبت) | أيام نهاية الأسبوع. |
| `gender` | `"neutral"` | مخاطبة من؟ `"male"` أو `"female"` أو `"neutral"`. |

### الدوال

| الدالة | مثال | الناتج |
| --- | --- | --- |
| `number` | `f.number(1234.567, 2)` | `1,234.57` |
| `compact` | `f.compact(12500)` | `12.5 ألف` |
| `percent` | `f.percent(0.425)` | `42.5%` |
| `delta` | `f.delta(-0.12)` | `−12%` |
| `currency` | `f.currency(1500, "USD")` | `1,500.00 US$` |
| `currencyWords` | `f.currencyWords(1500)` | `ألف وخمسمائة جنيه مصري` |
| `bytes` | `f.bytes(1536)` | `1.5 KB` |
| `date` | `f.date("2026-12-06", "long")` | `الأحد، 6 ديسمبر 2026` |
| `dateTime` | `f.dateTime("2026-12-06T22:30:00Z")` | `7 ديسمبر، 12:30 ص` |
| `relative` | `f.relative("2026-12-05T12:00:00Z")` | `أمس` |
| `hijri` | `f.hijri("2026-12-17T00:00:00Z")` | `8 رجب 1448 هـ` |
| `duration` | `f.duration(200)` | `3س 20د` |
| `durationWords` | `f.durationWords(200)` | `3 ساعات و20 دقيقة` |
| `ordinal` | `f.ordinal(21)` | `الحادي والعشرون` |
| `list` | `f.list(["أحمد", "مريم"])` | `أحمد ومريم` |
| `address` | `f.address("مريم")` مع `gender: "female"` | `أهلاً بكِ يا مريم` |
| `greeting` | `f.greeting()` | `صباح الخير` / `نهارك سعيد` / `مساء الخير` |
| `today` | `f.today()` | تاريخ اليوم في منطقة الـformatter |
| `monthName` | `f.monthName(9, "hijri")` | `رمضان` |
| `range` | `f.range(1000, 5000)` | `1,000–5,000` |
| `dateRange` | `f.dateRange("2026-12-03", "2026-12-05")` | `من 3 إلى 5 ديسمبر 2026` |
| `page` | `f.page(3, 12)` | `صفحة 3 من 12` |
| `separators` | `f.separators()` | `{ group: ",", decimal: "." }` |
| `phone` | `f.phone("01012345678")` | `0101 234 5678` |

### الأرقام بالحروف (التفقيط)

```ts
numberToArabicWords(1250);   // "ألف ومائتان وخمسون"
numberToArabicWords(11000);  // "أحد عشر ألفاً"
currencyToWords(1500);       // "ألف وخمسمائة جنيه مصري"
```

`currencyToWords` بتعرف الجنيه المصري والدولار واليورو والريال السعودي والدرهم والكويتي
والقطري والأردني، وبتطابق اسم العملة مع العدد (جنيه، جنيهان، جنيهات، جنيهاً).

### الهجري والترتيب والنصوص

```ts
hijriParts("2026-12-17T00:00:00Z", { timeZone: "Africa/Cairo" });
// { year: 1448, month: 7, day: 8, monthName: "رجب" }

### أرقام الموبايل

```ts
import { formatPhone, normalizePhone, isMobile } from "arabic-intl";

formatPhone("01012345678");                             // "0101 234 5678"
formatPhone("01012345678", { style: "international" }); // "+20 101 234 5678"
formatPhone("+966512345678", { country: "SA" });        // "0512 345 678"
normalizePhone("0020 101 234 5678");                    // "+201012345678"
isMobile("0223456789");                                 // false — أرضي
```

الخطط موجودة لمصر والسعودية والإمارات والكويت وقطر والبحرين وعمان والأردن والعراق والمغرب
وتونس والجزائر وليبيا والسودان.

### الفترات وأرقام الصفحات

```ts
f.range(1000, 5000);                     // "1,000–5,000"
f.dateRange("2026-12-03", "2026-12-05"); // "من 3 إلى 5 ديسمبر 2026"
f.page(3, 12);                           // "صفحة 3 من 12"
f.separators();                          // { group: ",", decimal: "." }
```

sortArabic(["زيد", "أحمد", "باسم"]);   // ["أحمد", "باسم", "زيد"]
compareArabic("أحمد", "احمد");         // 0
normalizeArabic("مصطفى");              // "مصطفي"
bidiIsolate("12 GB");                  // عزل الرقم والوحدة داخل نص عربي
hasBidiConflict("أضف 12 ملف");          // true
```

### أمثلة جاهزة

في مجلد [`examples/`](./examples) تلات مشاريع شغالة ومختبرة في CI: سكربت Node بيطبع فاتورة،
وكومبوننت React، وصفحة Next.js App Router بتترندر على السيرفر.

### المتطلبات

Node 18 أو أحدث، أو أي متصفح به ICU كامل. بدون أي اعتماديات.

### الترخيص

MIT.

## Engineer's review route

See [CONTRIBUTING.md](CONTRIBUTING.md) for the locale and packaging checklist and [SECURITY.md](SECURITY.md) for responsible reporting. The [npm package](https://www.npmjs.com/package/arabic-intl), [release history](https://github.com/moatazsmohamed/arabic-intl/releases), and [CI runs](https://github.com/moatazsmohamed/arabic-intl/actions) are distinct sources: a manifest change is not a published package.
