# arabic-intl

Arabic-first formatting and timezone-safe date math, built on the platform `Intl` API.
Zero dependencies, fully typed, ships ESM and CommonJS.

```bash
npm install arabic-intl
```

## Why this exists

Every Arabic app I shipped ran into the same three problems, and each one has a small
correct answer that is easy to get wrong.

**Digits.** Arabic UI is easier to read with Latin digits. Tabular figures line up in a
dashboard, and Arabic-Indic digits inside a chart axis or a column of numbers look broken.
But the digit set is not something you want to remember at 40 call sites, so the formatter
sets it once and every method follows. `numbering: "arab"` switches the whole formatter
back when a design calls for it.

**A calendar day is not an instant.** `new Date("2026-12-06")` is UTC midnight, and the
moment a formatter applies a local timezone it can render as the 5th. Server timestamps
have the opposite problem: they are instants and must be rendered in the app's timezone.
This package keeps the two apart, so a plain date stays the same date everywhere and a
timestamp lands on the right day.

**Arabic has six plural forms.** `count === 1 ? "يوم" : "أيام"` is the classic bug. Two
wants "يومان", and eleven wants "يوماً". `arabicPlural` applies the CLDR categories.

The code was extracted from two of my own production apps (Madar, an Arabic team-operations
platform, and Social Intelligence, a bilingual analytics dashboard), then generalised,
typed and tested.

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
f.duration(200);                                   // "3س 20د"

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
| `currency` | `"EGP"` | Default for `currency()` when no code is passed. |
| `weekStartsOn` | `6` (Saturday) | First day of the week for `startOfWeek()`. |
| `weekend` | `[5, 6]` (Fri, Sat) | Weekend days for `isWeekend()`. |

Pass any other locale to get the same API in another language:

```ts
const en = createFormatter({ locale: "en-GB", timeZone: "Africa/Cairo" });
en.number(1234.5);          // "1,234.5"
en.date("2026-12-06");      // "6 December 2026"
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
| `bytes(1536)` | `1.5 KB` | `1.5 KB` |
| `date("2026-12-06")` | `6 ديسمبر 2026` | `6 December 2026` |
| `dayMonth("2026-12-06")` | `6 ديسمبر` | `6 Dec` |
| `monthLabel("2026-12-06")` | `ديسمبر 2026` | `December 2026` |
| `weekday("2026-12-06")` | `الأحد` | `Sun` |
| `dateTime("2026-12-06T22:30:00Z")` | `7 ديسمبر، 12:30 ص` | `7 Dec, 00:30` |
| `time("2026-12-06T22:30:00Z")` | `12:30 ص` | `00:30` |
| `relative("2026-12-05T12:00:00Z")` | `أمس` | `yesterday` |
| `duration(200)` | `3س 20د` | `3س 20د` |
| `clock(200000)` | `00:03:20` | `00:03:20` |
| `greeting()` | `صباح الخير` / `نهارك سعيد` / `مساء الخير` | Arabic only |
| `today()` | `2026-12-06` | `2026-12-06` |

Notes:

- `percent` and `delta` take a ratio, so `1` is 100%. `delta` uses a real minus sign
  (U+2212) so numbers align in a table.
- `bytes` uses binary units (1024), because storage meters count bytes, not decimal GB.
- `date` accepts `"short" | "medium" | "long"`. Styles are explicit rather than
  `Intl` `dateStyle`, because CLDR renders Arabic `medium` as the numeric `06/12/2026`.
- `greeting` answers in Arabic by design: it is the string an Arabic app puts above the
  dashboard, not a translated label.
- `duration` labels are Arabic by default (`س`, `د`). Pass your own:
  `f.duration(200, { hour: "h", minute: "m" })` returns `"3h 20m"`.
- Some `Intl` output carries invisible direction marks around `%` and currency symbols.
  The rendered text is right; compare with `toContain` in tests, not with `===`.

## Date math

Pure functions over `YYYY-MM-DD` calendar days. No formatter needed, no timezone drift.

| function | example |
| --- | --- |
| `parseISODate("2026-12-06")` | `Date` at 2026-12-06T00:00:00.000Z |
| `toISODate(date)` | `"2026-12-06"` |
| `isISODate("2026-02-30")` | `false` |
| `addDays("2026-12-31", 1)` | `"2027-01-01"` |
| `addMonths("2026-01-31", 1)` | `"2026-02-28"` (clamped to month end) |
| `daysBetween("2026-12-06", "2027-01-01")` | `26` |
| `weekdayOf("2026-12-06")` | `0` (Sunday) |
| `startOfWeek("2026-12-06")` | `"2026-12-05"` (Saturday) |
| `startOfWeek("2026-12-06", 1)` | `"2026-11-30"` (Monday) |
| `startOfMonth("2026-12-06")` | `"2026-12-01"` |
| `endOfMonth("2024-02-10")` | `"2024-02-29"` |
| `isWeekend("2026-12-05")` | `true` |

## Timezone helpers

| function | example |
| --- | --- |
| `isoDateInTz(new Date("2026-12-06T22:30:00Z"), "Africa/Cairo")` | `"2026-12-07"` |
| `timeInTz(new Date("2026-12-06T07:30:00Z"), "Africa/Cairo")` | `"09:30"` |
| `zonedToUtc("2026-12-06", "09:30", "Africa/Cairo")` | `2026-12-06T07:30:00.000Z` |
| `todayISO("Africa/Cairo")` | today in Cairo, not in the server's zone |
| `assertTimeZone("Africa/Cairo")` | returns the zone, throws `RangeError` for a bad one |
| `resolveTimeZone()` | the runtime's IANA zone, `"UTC"` as a fallback |

`zonedToUtc` resolves the offset twice, so a wall-clock time that falls near a DST change
still converts to the right instant.

## Text helpers

```ts
import { initials, slugify, toArabicDigits, toLatinDigits, containsArabic } from "arabic-intl";

initials("Moataz Mohamed");   // "MM"
initials("معتز محمد");         // "مم"
slugify("مرحبا بالعالم Hello!"); // "مرحبا-بالعالم-hello"
toArabicDigits("2026");       // "٢٠٢٦"
toLatinDigits("٢٠٢٦");        // "2026"
containsArabic("معتز");       // true
```

`slugify` keeps any Unicode letter or digit, so an Arabic title survives as a readable
slug instead of collapsing to an empty string.

## Arabic plurals

```ts
import { arabicPlural } from "arabic-intl";

const days = { one: "يوم", two: "يومان", few: "أيام", many: "يوماً", other: "يوم" };

arabicPlural(1, days);   // "يوم"
arabicPlural(2, days);   // "يومان"
arabicPlural(5, days);   // "أيام"
arabicPlural(15, days);  // "يوماً"
arabicPlural(100, days); // "يوم"
```

`arabicPluralCategory(count)` returns the CLDR category on its own
(`"zero" | "one" | "two" | "few" | "many" | "other"`) when you need to pick a form yourself.

## Compatibility

- Node 18 or newer, with full ICU data (Node ships it by default).
- Any browser with `Intl.RelativeTimeFormat` (every current browser).
- `Intl.DateTimeFormat` needs an IANA database for timezone work. In stripped-down
  runtimes (some serverless images), pass `timeZone: "UTC"` or install full ICU data.
- ESM and CommonJS entry points, both with type declarations.

## Development

```bash
npm install
npm run typecheck   # tsc, no emit
npm run build       # dist/esm + dist/cjs with declarations
npm test            # node:test via tsx, 28 tests
npm run pack:check  # what would be published
```

## License

MIT. See [LICENSE](./LICENSE).
