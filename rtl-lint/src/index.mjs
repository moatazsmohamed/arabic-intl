// arabic-intl/rtl-lint — RTL mistake linter. Zero dependencies.
// Catches physical CSS, physical Tailwind classes, Arabic typography
// breakage, un-isolated numbers, and missing direction attributes.
export const RULES = [
  { id: "physical-margin", severity: "error", re: /margin-(left|right)\s*:/, fix: "margin-inline-start / margin-inline-end (Tailwind: ms- / me-)", autofix: (s) => s.replace(/margin-left(\s*:)/g, "margin-inline-start$1").replace(/margin-right(\s*:)/g, "margin-inline-end$1") },
  { id: "physical-padding", severity: "error", re: /padding-(left|right)\s*:/, fix: "padding-inline-start / padding-inline-end (ps- / pe-)", autofix: (s) => s.replace(/padding-left(\s*:)/g, "padding-inline-start$1").replace(/padding-right(\s*:)/g, "padding-inline-end$1") },
  { id: "physical-inset", severity: "error", re: /(^|[;{\s])(left|right)\s*:/, fix: "inset-inline-start / inset-inline-end (start- / end-)", autofix: (s) => s.replace(/(^|[;{\s])left(\s*:)/g, "$1inset-inline-start$2").replace(/(^|[;{\s])right(\s*:)/g, "$1inset-inline-end$2") },
  { id: "physical-text-align", severity: "warn", re: /text-align\s*:\s*(left|right)\b/, fix: "text-align: start / end", autofix: (s) => s.replace(/text-align(\s*:\s*)left\b/g, "text-align$1start").replace(/text-align(\s*:\s*)right\b/g, "text-align$1end") },
  { id: "physical-border", severity: "warn", re: /border-(left|right)(-(width|style|color))?\s*:/, fix: "border-inline-start / border-inline-end", autofix: (s) => s.replace(/border-left/g, "border-inline-start").replace(/border-right/g, "border-inline-end") },
  { id: "physical-radius", severity: "warn", re: /border-(top|bottom)-(left|right)-radius\s*:/, fix: "border-start-start-radius / border-start-end-radius / border-end-start-radius / border-end-end-radius" },
  { id: "letter-spacing-arabic", severity: "error", re: /letter-spacing\s*:(?!\s*0(?=[;}\s"'])|\s*normal\b)/, fix: "letter-spacing: 0 for Arabic — it tears connected letters apart", autofix: (s) => s.replace(/letter-spacing\s*:\s*[^;}"']+/g, "letter-spacing: 0") },
  { id: "tailwind-physical", severity: "error", re: /\b(?:ml|mr|pl|pr|space-x|divide-x)-|\b(?:text-left|text-right|border-l|border-r|rounded-l|rounded-r)(?=$|[\s"'`}>/-])/, fix: "Use ms-/me-/ps-/pe-/start-/end-/text-start/text-end; space-x needs space-x-reverse in RTL" },
  { id: "tailwind-physical-position", severity: "error", re: /\b(left|right)-\d/, fix: "Use start- / end- instead of left- / right-" },
  { id: "translate-x", severity: "warn", re: /translateX\(|translate-x-/, fix: "Transforms do not flip in RTL — check the sign per direction" },
  { id: "scale-x-flip-all", severity: "warn", re: /scaleX\(\s*-1\s*\)|-scale-x-100/, fix: "Flip direction, not meaning: arrows flip, play/clock/checkmarks stay" },
  { id: "physical-float", severity: "warn", re: /float\s*:\s*(left|right)/, fix: "Use flex/grid with logical flow instead of float" },
  { id: "physical-clear", severity: "warn", re: /clear\s*:\s*(left|right)/, fix: "clear: inline-start / inline-end" },
  { id: "scroll-left", severity: "warn", re: /scrollLeft/, fix: "scrollLeft is negative in RTL in most browsers — normalize before use" },
  { id: "background-position-x", severity: "warn", re: /background-position\s*:\s*(left|right)/, fix: "Background position does not flip — mirror it under [dir=rtl]" },
  { id: "text-indent-physical", severity: "warn", re: /text-indent\s*:\s*[^0]/, fix: "Check text-indent direction in RTL paragraphs" },
];

const ARABIC = /[\u0600-\u06FF]/;

export function lintCode(code, options = {}) {
  const issues = [];
  const lines = String(code).split("\n");
  let disabled = false;
  lines.forEach((ln, i) => {
    if (/rtl-lint-enable/.test(ln)) disabled = false;
    if (disabled || /rtl-lint-disable(?!-next-line)/.test(ln)) { if (/rtl-lint-disable(?!-next-line)/.test(ln)) disabled = true; return; }
    if (i > 0 && /rtl-lint-disable-next-line/.test(lines[i - 1])) return;
    for (const r of RULES) {
      if (options.rules && !options.rules.includes(r.id)) continue;
      if (r.re.test(ln)) issues.push({ rule: r.id, line: i + 1, snippet: ln.trim().slice(0, 90), fix: r.fix, severity: r.severity, autofixable: Boolean(r.autofix) });
    }
    if (ARABIC.test(ln) && /\d{4,}/.test(ln.replace(/#[0-9a-fA-F]{3,8}\b/g, "")) && !/bdi|bidiIsolate|dir=/.test(ln))
      issues.push({ rule: "number-inside-arabic", line: i + 1, snippet: ln.trim().slice(0, 90), fix: 'Wrap numbers/phones/prices in <bdi> or dir="ltr"', severity: "warn", autofixable: false });
    if (/<input[^>]*type=["'](email|password|tel|url)["']/.test(ln) && !/dir=["']ltr["']/.test(ln))
      issues.push({ rule: "ltr-input-missing-dir", line: i + 1, snippet: ln.trim().slice(0, 90), fix: 'Email/password/phone/URL inputs need dir="ltr"', severity: "error", autofixable: false });
    if (/<input(?![^>]*type=["'](email|password|tel|url|number|date|checkbox|radio|hidden)["'])[^>]*>/.test(ln) && !/dir=/.test(ln) && /placeholder=["'][^"']*[\u0600-\u06FF]/.test(ln))
      issues.push({ rule: "free-input-missing-dir-auto", line: i + 1, snippet: ln.trim().slice(0, 90), fix: 'Free-text inputs need dir="auto" so direction follows the user', severity: "warn", autofixable: false });
  });
  if (/<html(?![^>]*dir=)/.test(code))
    issues.push({ rule: "missing-dir", line: 1, snippet: "<html>", fix: '<html lang="ar" dir="rtl">', severity: "error", autofixable: false });
  if (/<html[^>]*dir=["']rtl["']/.test(code) && !/<html[^>]*lang=/.test(code))
    issues.push({ rule: "missing-lang", line: 1, snippet: '<html dir="rtl">', fix: 'Add lang="ar" so screen readers and fonts pick Arabic', severity: "warn", autofixable: false });
  return issues;
}

export function scoreIssues(issues) {
  const errors = issues.filter((i) => i.severity === "error").length;
  const warns = issues.filter((i) => i.severity === "warn").length;
  return Math.max(0, 100 - errors * 15 - warns * 5);
}

export function fixCode(code) {
  let out = String(code);
  const applied = [];
  for (const r of RULES) {
    if (!r.autofix) continue;
    const next = r.autofix(out);
    if (next !== out) { applied.push(r.id); out = next; }
  }
  return { code: out, applied };
}

export const SAMPLE_BAD = `<html lang="ar">
<div class="card ml-4 pl-6 text-left" style="margin-left:16px; letter-spacing:2px">
  اتصل بينا على 00000000000 في أي وقت
  <span style="float:right">السعر 1500 جنيه</span>
  <input type="email" placeholder="you@example.com">
</div>`;
