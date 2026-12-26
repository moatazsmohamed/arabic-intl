// الفاحص انتقل لحزمة packages/rtl-lint (arabic-intl/rtl-lint) — الموقع بيستهلكها.
// @ts-ignore - حزمة محلية ESM بأنواعها في src/index.d.ts
import { lintCode, fixCode, scoreIssues, SAMPLE_BAD as PKG_SAMPLE } from "../../rtl-lint/src/index.mjs";
export { fixCode, scoreIssues };
export type Issue = { rule: string; line: number; snippet: string; fix: string; severity: "error" | "warn"; autofixable?: boolean };
export function checkCode(code: string): Issue[] { return lintCode(code) as Issue[]; }
export const SAMPLE_BAD = PKG_SAMPLE;
export const MISTAKES = [ // rtl-lint-disable
  { n: "01", title: "CSS فيزيائي", en: "Physical CSS", bad: "margin-left: 16px;\ntext-align: left;", good: "margin-inline-start: 16px;\ntext-align: start;", note: "الخصائص الفيزيائية مش بتتقلب أبدًا. المنطقية بتتبع اتجاه الصفحة." },
  { n: "02", title: "قلب كل الأيقونات", en: "Flip direction, not meaning", bad: "/* flip everything */\n.icon { transform: scaleX(-1); }", good: "/* arrows flip, play/clock/check stay */\n[dir=rtl] .arrow { transform: scaleX(-1); }", note: "أسهم الرجوع والتقدم بتشاور شمال ← في العربي. التشغيل والساعة والصح ثابتة." },
  { n: "03", title: "الأرقام جوه العربي", en: "Numbers inside Arabic", bad: "<p>اتصل على 01035712862 دلوقتي</p>", good: "<p>اتصل على <bdi>01035712862</bdi> دلوقتي</p>", note: "الأرقام والأسعار بتتلخبط جوه النص العربي. اعزلها بـ bdi." },
  { n: "04", title: "خطوط لاتينية على عربي", en: "Latin typography", bad: "h1 { letter-spacing: 2px; line-height: 1.2; }", good: "h1 { letter-spacing: 0; line-height: 1.8; }", note: "التباعد بيقطع الحروف المتصلة. العربي محتاج ارتفاع سطر أكبر." },
  { n: "05", title: "فورم ضد المستخدم", en: "Forms that fight the user", bad: "<label>Email</label>\n<input dir=\"rtl\" type=\"email\">", good: "<label>البريد الإلكتروني</label>\n<input dir=\"ltr\" type=\"email\">", note: "ليبل عربي، وحقول إيميل وباسورد LTR، وdir=auto للي بيكتبه المستخدم." },
];
export const CHECKLIST = ["dir=rtl وlang=ar على html","خصائص منطقية بس: inline-start/end","Tailwind: ms/me/ps/pe/start/end","الأسهم شمال ← والأيقونات ذات المعنى ثابتة","أرقام وهواتف وأسعار جوه bdi","letter-spacing صفر للعربي","line-height من 1.8 للعربي","حقول إيميل/باسورد/كود dir=ltr","dir=auto في مدخلات المستخدم الحرة","اختبار ببيانات عربية حقيقية طويلة"];
