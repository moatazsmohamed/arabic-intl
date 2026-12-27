# Quality and adoption

The package is dependency-free and has no runtime analytics. Keep it that way: adoption
should be measured from public package signals and willing pilot applications, not
from library users' private data.

## Before merging or tagging

From a clean checkout, run:

```sh
npm ci
npm run typecheck
npm test
npm run test:rtl-lint
npm run build
npm run test:package
npm run test:compat   # installs exact npm 0.3.0 as the public compatibility baseline
npm run test:release  # validate package/lockfile version and nonempty changelog
```

The candidate package smoke test packs the local build, installs it into an isolated
temporary directory without lifecycle scripts or network access, then checks ESM,
CommonJS, the RTL-lint subpath and CLI success/failure. Existing standalone examples
are still checked separately against the published npm release. Tagging and publishing
remain a separate, owner-approved release step (see RELEASING.md).

## Reproducible performance

```sh
npm run build
BENCH_WARMUP_MS=200 BENCH_MEASURE_MS=600 BENCH_SAMPLES=5 node bench/bench.mjs --json > benchmark.json
```

Record the commit, Node/ICU version, CPU, and benchmark configuration with each report.
Compare baseline and candidate on the same idle machine, and alternate the run order.
The JSON includes every sample and the median/min/max; don't claim speedups from a single
measurement or compare arbitrary CI runners. If one case regresses materially, repeat it
and investigate before release. CI's short benchmark run verifies only the output schema
and that measurements are finite, not performance targets.

## Rollout checklist

1. Start with existing Node, React and Next.js examples; validate the local candidate
   package before any release. Document the minimum Node version and package API.
2. After an approved npm release, pin its exact version in pilot projects (e.g., Madar,
   Social Intelligence). Review date-only versus timestamp formatting, currency/digits,
   RTL layout, and rendering on both server and browser. Run their normal CI before
   updating production.
3. Replace hand-written formatting a screen at a time, with existing screenshots or
   tests as the comparison. Use RTL-lint in report mode first so existing false positives
   can be reviewed rather than blocking delivery; later enforce new errors as a gate.
4. Collect voluntary feedback from the pilot maintainers. Publish a migration example
   and document any reproducible issues; don't infer adoption from downloads alone.

## Measurement log (weekly)

Record the dates and **observed values**, leaving unmeasured fields blank:

| Week ending | npm downloads (last 7 days) | GitHub issues opened/closed | Pilot projects with verified version | Notes/feedback |
| --- | ---: | --- | --- | --- |
| 2026-12-26 | 90 | — | — | Public pre-0.4.0 baseline, fetched 2026-12-27. |

- npm public downloads: `https://api.npmjs.org/downloads/point/last-week/arabic-intl`.
  The 30-day public count was 942 for 2026-11-27 through 2026-12-26, from
  `https://api.npmjs.org/downloads/point/last-month/arabic-intl`. The repository had
  1 star and 0 forks when checked 2026-12-27; these are separate engagement signals,
  not proof of production adoption. Verified pilot and unique-developer counts remain unknown.
  Recheck the exact weekly window after release; record deltas only against comparable dates.
  These include CI and repeat downloads; they are not unique developers.
- GitHub Issues and releases: record opening/closing dates and recurring defects.
- A verified pilot means the package version is in its lockfile and its normal
  build/test checks passed; count the project only once. A deployed pilot requires
  separate deployment evidence.
- Compare benchmark medians against a dated local baseline. Keep raw measurement
  files if possible and avoid fabricated counters or performance claims.

Review the log monthly to prioritize recurring formatting bugs, compatibility and
documentation gaps. Do not send usage telemetry from the library or make adoption
claims without a source.
