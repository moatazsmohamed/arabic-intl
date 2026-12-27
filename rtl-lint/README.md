# arabic-intl/rtl-lint

فاحص أخطاء RTL للواجهات العربية — جزء من مكتبة [arabic-intl](https://github.com/moatazsmohamed/arabic-intl).
RTL is not `dir="rtl"`. This linter catches the mistakes that break Arabic interfaces.

## الاستخدام / Usage

Requires arabic-intl 0.4.0 or newer. Install the root package first (`npm install arabic-intl`). The programmatic linter subpath is ESM; the root formatter remains ESM/CommonJS.

```bash
npx rtl-lint src/            # scan a folder
npx rtl-lint --fix app.css   # auto-fix physical → logical properties
npx rtl-lint --json src/     # machine-readable report (CI)
```

```js
import { lintCode, fixCode, scoreIssues } from "arabic-intl/rtl-lint";
const issues = lintCode(code);        // [{rule, line, snippet, fix, severity, autofixable}]
const { code: fixed } = fixCode(code);
```

## القواعد / Rules

| Rule | Severity | بيصطاد إيه |
|---|---|---|
| physical-margin / padding / inset / border / radius | error/warn | `margin-left` وأخواتها بدل الخصائص المنطقية |
| physical-text-align | warn | `text-align: left` بدل `start` |
| letter-spacing-arabic | error | تباعد حروف بيقطع الحروف العربية المتصلة |
| tailwind-physical / -position | error | `ml-` `pl-` `text-left` `left-4` `space-x` |
| translate-x / scale-x-flip-all | warn | تحويلات مش بتتقلب / قلب كل الأيقونات |
| physical-float / clear | warn | float فيزيائي |
| scroll-left / background-position-x | warn | سلوك مختلف في RTL |
| number-inside-arabic | warn | أرقام/هواتف جوه عربي من غير `<bdi>` |
| ltr-input-missing-dir | error | إيميل/باسورد/هاتف من غير `dir="ltr"` |
| free-input-missing-dir-auto | warn | مدخل حر من غير `dir="auto"` |
| missing-dir / missing-lang | error/warn | `<html>` من غير اتجاه/لغة |

Exit code 1 عند وجود errors — جاهز لـ CI. صفر تبعيات.
