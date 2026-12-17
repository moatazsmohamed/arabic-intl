# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses
[semantic versioning](https://semver.org/spec/v2.0.0.html).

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
