# Arabic typography (unreleased draft)

The next typography toolkit lives at `arabic-intl/typography` (ESM, CommonJS, TypeScript).
**This API is proposed on a development branch, not available in npm 0.4.0.**
Try the packed candidate locally; do not install a nonexistent newer version.

## 1. Card titles and character counters

```ts
import { graphemeLength, truncateGraphemes } from "arabic-intl/typography";

graphemeLength("مُحَمَّد"); // 4
graphemeLength("👩🏽‍💻🇪🇬"); // 2
truncateGraphemes("مُحَمَّد", 3); // "مُحَ…"
```

A count is based on Unicode grapheme boundaries rather than string length. The limit includes
the suffix, which defaults to an ellipsis. A source that fits is returned byte-for-byte;
a zero limit returns an empty string. Pass an empty suffix for hard truncation. The suffix
is also split by grapheme boundaries if needed. Count limits do not replace database byte limits
or visual line clamping; fonts, Arabic joining and ICU versions can affect rendering.

## 2. Mixed Arabic/Latin labels

```ts
import { analyzeArabicLatinText, isolateInlineText } from "arabic-intl/typography";

analyzeArabicLatinText("12 مُحَمَّد CPU");
// {firstDirection:"rtl", hasArabicLetters:true, hasLatinLetters:true,
//  mixedArabicLatin:true, hasBidiControls:false}

const label = isolateInlineText("CPU 12 GB", "ltr");
// "\u2066CPU 12 GB\u2069" — one LTR isolate
```

Arabic/Latin analysis ignores digits, punctuation and combining marks. It reports the first
recognized Arabic or Latin letter, not the full Unicode bidi layout. Other scripts do not
set the first direction, so for arbitrary multilingual DOM text use the browser's
`dir="auto"` with `<bdi>`, not this heuristic. NFC and shaping are not modified.

`isolateInlineText` strips prior bidi controls before creating its own isolate. This prevents
embedded isolate terminators from closing that wrapper. It preserves the actual letters,
tashkeel and ZWNJ/ZWJ. It accepts one line, rejecting paragraph/line separators; split multiple
paragraphs and isolate each separately.

Render the output as plain text through the framework's normal escaping (never inject
untrusted input as HTML). This is a display utility, not an XSS protection, identity
validator, or complete spoofing detector. It does not reverse strings or reshape Arabic.

## 3. Accessible RTL card

```tsx
function TaskCard({ title, disk }: { title: string; disk: string }) {
  return (
    <article lang="ar" dir="rtl">
      <h2 aria-label={title}><bdi dir="auto">{truncateGraphemes(title, 28)}</bdi></h2>
      <p>المساحة: <bdi dir="auto">{disk}</bdi></p>
    </article>
  );
}
```

Use native `bdi` for interpolated DOM text. Use plain-text isolation for console logs, labels
inside a string or text-only exports where markup is not available. A visual truncation
should preserve access to the full title (as in the heading's accessible name).

## Requirements and candidate testing

The grapheme helpers require `Intl.Segmenter` (Node 18+ with ICU and supporting browsers).
They fail explicitly if segmentation is unavailable, rather than splitting a sequence incorrectly.
Script analysis and plain-text isolation work independently of segmentation.

```bash
npm ci
npm run typecheck
npm run build
npm test
npm run test:package
npm run test:compat
```

The test suite checks Arabic marks, Persian Arabic-script letters, Western/Arabic/Persian
digits, emoji sequences, suffix budgets, pre-existing bidi controls and paragraph boundaries.
The packed consumer test checks both module formats and TypeScript declaration resolution.
