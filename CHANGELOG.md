# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses
[semantic versioning](https://semver.org/spec/v2.0.0.html).

## [0.4.0] - 2026-12-27

### Added

- A dependency-free RTL linter: import `lintCode`, `fixCode`, `scoreIssues` and rule
  metadata from `arabic-intl/rtl-lint`, or scan files with the installed `rtl-lint`
  command. The subpath supports ESM; the original root package remains dual ESM/CommonJS.
- An RTL Toolkit playground using the candidate package's actual linter API.
- Automated candidate tarball installation, root API compatibility against npm 0.3.0,
  TypeScript consumer checks and CLI exit-code checks across supported Node versions.
- Deterministic regressions for calendar arithmetic, Arabic digit/normalization round
  trips and all supported phone plans; RTL checks for bare physical Tailwind utilities.
- Repeated benchmark samples with Node/ICU/CPU metadata and JSON output, plus an
  adoption measurement and pilot rollout guide without package telemetry.

### Fixed

- The RTL linter catches bare `text-left`, `text-right` and physical border/radius
  utilities, including variant-prefixed classes.
- Example contact details use fictional values; no actual contact number is embedded
  in the packaged linter's example.
- Release metadata, lockfile and changelog are validated before publication. A
  publish requires a matching version tag; a dry run never publishes.

### Compatibility

- Existing `arabic-intl` root APIs are unchanged since 0.3.0. Node >=18, bundled
  types, ESM/CommonJS root imports and zero runtime dependencies are retained.

## [0.3.0] - 2026-12-17

### Added

- Phone numbers: `formatPhone()`, `normalizePhone()` and `isMobile()`, with plans for
  Egypt, Saudi Arabia, the UAE, Kuwait, Qatar, Bahrain, Oman, Jordan, Iraq, Morocco,
  Tunisia, Algeria, Libya and Sudan. `f.phone()` uses the formatter's `country`.
- Month names for both calendars: `monthName()`, `monthNames()`, `GREGORIAN_MONTHS`,
  `HIJRI_MONTHS`, and `f.monthName()`.
- `f.range()`, `f.dateRange()`, `f.page()` and `f.separators()`: numeric ranges, date
  periods that drop what both ends share, a page counter, and the locale's separators.
- `currencyToWords(amount, code, { fractions: true })` writes the smaller unit too, and
  the currency table grew to 21 codes with their fractions (قرش، هللة، فلس، سنتيم، مليم).
- `examples/`: a Node script, a React component and a Next.js App Router page, each
  installed against the published package and run in CI.
- `npm run bench`: a fixed-time benchmark of the calls an app makes in a render loop.

### Changed

- The demo page is a playground: type any number, date, text or phone number and every
  function runs on it live, with copy-ready code under each result.
- Faster hot paths. `Intl` formatters are cached by a cheap string key instead of a
  `JSON.stringify` of an options object, and `hijri()` caches its calendar formatters,
  which took it from about 8k to 277k calls a second. `relative()` and `durationWords()`
  no longer build their constant tables per call.
- Tests: 80, up from 63.

## [0.2.0] - 2026-12-17

### Added

- Numbers in words (تفقيط): `numberToArabicWords()` and `currencyToWords()`, with the
  currency noun agreeing with the amount for EGP, USD, EUR, SAR, AED, KWD, QAR and JOD.
- Hijri dates: `hijriParts()` and `hijriDate()` for Umm al-Qura, plus `f.hijri()` in the
  formatter's timezone and digit set.
- Arabic search and sorting: `normalizeArabic()`, `compareArabic()`, `sortArabic()` and
  `arabicCollator()`. Tashkeel and the alef variants fold, and numbers inside strings sort
  numerically.
- Bidi helpers: `bidiIsolate()`, `stripBidiMarks()` and `hasBidiConflict()`.
- New formatter methods: `ordinal()`, `durationWords()`, `list()`, `currencyWords()` and
  `address()`.
- Gender in address: the `gender` formatter option, plus `gendered()`,
  `addressGreeting()`, `addressSuffix()` and `youPronoun()`.
- A bilingual README (English and Arabic) and a browser demo at
  https://moatazsmohamed.github.io/arabic-intl/ that runs the published package.

### Changed

- The test suite covers every new function: 63 tests, up from 28.

## [0.1.1] - 2026-12-12

### Changed

- Releases publish from GitHub Actions on a version tag, and the publish
  carries a provenance attestation. The publish step authenticates with a
  scoped npm token from the repository secrets and falls back to npm trusted
  publishing over OIDC when that secret is absent. The GitHub Release notes
  come from this file. See `RELEASING.md`.
- The repository is public, which npm requires to verify the provenance
  attestation and show the "Built and signed on GitHub Actions" badge.

## [0.1.0] - 2026-12-06

### Added

- `createFormatter(options)`: numbers, compact numbers, percentages, deltas,
  currency, bytes, calendar dates, instants, relative time, durations, clocks,
  greetings, and week helpers, all bound to one locale, timezone and digit system.
- Calendar-day math that never shifts across timezones: `parseISODate`,
  `toISODate`, `isISODate`, `addDays`, `addMonths`, `daysBetween`, `weekdayOf`,
  `startOfWeek`, `startOfMonth`, `endOfMonth`, `isWeekend`.
- Timezone helpers: `isoDateInTz`, `timeInTz`, `zonedToUtc`, `todayISO`,
  `resolveTimeZone`, `assertTimeZone`.
- Text helpers: `initials`, `slugify`, `toArabicDigits`, `toLatinDigits`,
  `containsArabic`.
- Arabic plural selection with the six CLDR categories: `arabicPlural`,
  `arabicPluralCategory`.
- Dual ESM and CommonJS builds with bundled type declarations, and 28 tests
  covering calendar edges, DST, Arabic plurals and digit policies.
