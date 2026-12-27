# Arabic localization toolkit roadmap

The library is already a zero-dependency Arabic-first runtime: date/time helpers, numbers/currency/words, plurals, normalization/collation, bidi isolation, Hijri, gender, phone plans and month names are present at the root. RTL lint is a separate ESM subpath and CLI. Do not add duplicates or fork the established behavior.

| Track | Existing foundation | Next direction |
| --- | --- | --- |
| Formatting and input | `createFormatter`, words, phones, calendar utilities | **Milestone 1:** strict normalized decimal/number/percent form input, dual-format subpath, clear errors. Later: locale-bound currency validation, controlled editing/caret behavior and exact money boundaries. |
| Typography and bidi | `bidiIsolate`, `stripBidiMarks`, `hasBidiConflict`, text normalization | Evaluate grapheme-safe truncation, directional segmentation and mixed Arabic/Latin field examples. Test actual Unicode character cases; never treat Arabic shaping as string reversal. |
| RTL lint and tooling | `rtl-lint` CLI and ESM package subpath, toolkit playground | Document safe autofix boundaries; expand syntax-aware fixtures, logical CSS/JSX rules and integrations. Keep lint rule IDs and scoring backward compatible. |
| Locale data | Country phone plans, currency/word metadata, calendar/month names | Define source/date/confidence for locale datasets, generated conformance fixtures and versioned metadata, using native Intl where sufficient. No speculative normative rules. |
| Integration | Node, React, Next.js examples and browser playground | Publish reusable form patterns, server validation examples, locale switching, accessible input errors. Add actual package-based interactive demos after publishing; avoid pretending unreleased APIs are already on npm. |
| Delivery quality | ESM/CJS root, CI, tarball consumer tests, release preflight | Maintain package-size and benchmark baselines, deterministic Unicode/ICU fixtures, Node support and backward compatibility. Track downloads without telemetry or claims of unique users. |

## Milestone 1 acceptance

- Strict parse result for Arabic-Indic, Eastern Arabic-Indic and Latin decimal input, with validation of separator family, digit grouping, sign and fraction.
- Preserve exact decimal string for validated money/form data; numeric result rejects unsafe magnitudes, overflow and underflow and documents IEEE-754 rounding.
- Percent parser returns a ratio and demands an actual percent suffix.
- Reject unsupported labels and embedded bidi controls rather than silently strip or reinterpret them.
- Separate `arabic-intl/input` subpath in ESM and CommonJS with typed result discrimination, no dependency or root API changes; browser-independent tests and packed consumer test.
- Document the supported conventions and non-goals clearly. No release/version bump in this milestone; a future version requires separate approval.

See [input integration guide](docs/LOCALIZATION_INPUT.md).
