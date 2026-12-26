const RULES: [string, string, string][] = [ // rtl-lint-disable
  ["physical-margin / padding / inset", "error", "margin-left وأخواتها بدل الخصائص المنطقية inline-start/end"],
  ["physical-border / radius / text-align", "warn", "حدود وزوايا ومحاذاة فيزيائية بدل المنطقية"],
  ["letter-spacing-arabic", "error", "تباعد حروف بيقطع الحروف العربية المتصلة"],
  ["tailwind-physical", "error", "ml- pl- text-left space-x بدل ms- ps- text-start"],
  ["tailwind-physical-position", "error", "left-4 بدل start-4"],
  ["translate-x / scale-x-flip-all", "warn", "تحويلات مش بتتقلب، وقلب كل الأيقونات"],
  ["physical-float / clear", "warn", "float فيزيائي بدل flex/grid"],
  ["scroll-left / background-position-x", "warn", "سلوك بيختلف في RTL ولازم تطبيع"],
  ["number-inside-arabic", "warn", "أرقام وهواتف جوه عربي من غير bdi"],
  ["ltr-input-missing-dir", "error", "إيميل/باسورد/هاتف من غير dir=ltr"],
  ["free-input-missing-dir-auto", "warn", "مدخل حر من غير dir=auto"],
  ["missing-dir / missing-lang", "error/warn", "html من غير اتجاه أو لغة"],
];
export default function Docs() {
  return (
    <main className="min-h-screen px-6 py-14 md:px-16">
      <h1 className="text-5xl font-black">التوثيق — <span dir="ltr" className="text-[#e63b2e]">rtl-lint</span></h1>
      <p className="mt-3 max-w-3xl text-xl">الفاحص بقى حزمة مستقلة جوه المشروع: <code dir="ltr">rtl-lint/</code> — مكتبة وCLI واختبارات، صفر تبعيات، جزء من المكتبة كـ <code dir="ltr">arabic-intl/rtl-lint</code>.</p>
      <pre dir="ltr" className="mt-6 overflow-x-auto rounded-3xl bg-[#16130e] p-6 text-start text-sm leading-7 text-[#f7f0e1]">{`npx rtl-lint src/            # scan
npx rtl-lint --fix app.css   # physical → logical auto-fix
npx rtl-lint --json src/     # CI report (exit 1 on errors)

import { lintCode, fixCode, scoreIssues } from "arabic-intl/rtl-lint";`}</pre>
      <h2 className="mt-10 text-3xl font-black">القواعد ({RULES.length} مجموعة)</h2>
      <div className="mt-4 overflow-x-auto rounded-3xl border-2 border-[#16130e] bg-white">
        <table className="w-full text-start">
          <thead><tr className="bg-[#16130e] text-[#f7f0e1]"><th className="p-4">القاعدة</th><th className="p-4">الخطورة</th><th className="p-4">بيصطاد إيه</th></tr></thead>
          <tbody>{RULES.map(([r, s, d]) => <tr key={r} className="border-t"><td className="p-4 font-bold" dir="ltr">{r}</td><td className="p-4">{s === "error" ? "⛔" : "⚠️"} {s}</td><td className="p-4">{d}</td></tr>)}</tbody>
        </table>
      </div>
      <h2 className="mt-10 text-3xl font-black">التركيب في CI</h2>
      <pre dir="ltr" className="mt-4 overflow-x-auto rounded-3xl bg-[#16130e] p-6 text-start text-sm leading-7 text-[#f7f0e1]">{`- name: RTL lint
  run: npx rtl-lint src/`}</pre>
      <p className="mt-4 text-lg">أي error بيوقع الـ build، فأخطاء RTL ما تعديش للبرودكشن تاني.</p>
    </main>
  );
}
