"use client";
import { useMemo, useState } from "react";
import { checkCode, fixCode, SAMPLE_BAD, MISTAKES, CHECKLIST } from "@/lib/checker";
import { toArabicDigits, numberToArabicWords, sortArabic, currencyToWords } from "arabic-intl";

export default function Page() {
  const [code, setCode] = useState(SAMPLE_BAD);
  const issues = useMemo(() => checkCode(code), [code]);
  const [done, setDone] = useState<boolean[]>(CHECKLIST.map(() => false));
  const [amount, setAmount] = useState(1500);
  const score = Math.max(0, 100 - issues.filter(i => i.severity === "error").length * 15 - issues.filter(i => i.severity === "warn").length * 5);
  return (
    <main className="min-h-screen overflow-x-clip">
      <div className="h-3 bg-[#e63b2e]" />
      <header className="relative halftone px-6 py-16 md:px-16">
        <span aria-hidden className="pointer-events-none absolute -top-10 start-0 select-none text-[22rem] font-black leading-none text-[#1d4ed8]/10">ع</span>
        <p className="relative inline-block -rotate-2 bg-[#16130e] px-3 py-1 font-bold text-[#f7f0e1]">arabic-intl × RTL Toolkit</p>
        <h1 className="relative mt-6 max-w-3xl text-5xl font-black leading-[1.3] md:text-7xl">RTL مش مجرد <span dir="ltr" className="text-[#e63b2e]">dir=&quot;rtl&quot;</span></h1>
        <p className="relative mt-4 max-w-2xl text-xl">أداة تفاعلية كبيرة حوالين أخطاء الواجهات العربية: افحص الكود، شوف قبل/بعد، طبّق القائمة، وخد مكونات جاهزة — مبنية على مكتبة <b dir="ltr">arabic-intl</b> المفتوحة.</p>
        <div className="relative mt-8 flex flex-wrap gap-3 font-bold">
          <a href="#checker" className="rounded-full bg-[#e63b2e] px-6 py-3 text-white">افحص الكود ←</a>
          <a href="#mistakes" className="rounded-full border-2 border-[#16130e] px-6 py-3">الخمس غلطات</a>
          <a href="https://github.com/moatazsmohamed/arabic-intl" className="rounded-full bg-[#1d4ed8] px-6 py-3 text-white" dir="ltr">GitHub ↗</a>
        </div>
      </header>

      <section id="checker" className="px-6 py-14 md:px-16">
        <h2 className="text-4xl font-black">🔍 فاحص أخطاء RTL</h2>
        <p className="mt-2 text-lg">الصق CSS أو HTML أو كلاسات Tailwind، والفاحص هيطلع الأخطاء الفيزيائية والتباعد والأرقام غير المعزولة.</p>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div><textarea dir="ltr" value={code} onChange={e => setCode(e.target.value)} rows={12} className="w-full rounded-3xl border-2 border-[#16130e] bg-white p-5 font-mono text-sm leading-6" /><button onClick={() => setCode(fixCode(code).code)} className="mt-3 rounded-full bg-[#1d4ed8] px-6 py-2 font-black text-white">إصلاح تلقائي ←</button></div>
          <div className="rounded-3xl border-2 border-[#16130e] bg-white p-5">
            <p className="text-2xl font-black">النتيجة: <span className={score >= 80 ? "text-green-700" : score >= 50 ? "text-amber-600" : "text-[#e63b2e]"}>{toArabicDigits(score)}/١٠٠</span> — {toArabicDigits(issues.length)} ملحوظة</p>
            <ul className="mt-4 space-y-3">
              {issues.map((i, k) => (
                <li key={k} className="rounded-2xl bg-[#f7f0e1] p-3">
                  <b>{i.severity === "error" ? "⛔" : "⚠️"} {i.rule}</b> <span className="text-sm opacity-70">سطر {toArabicDigits(i.line)}</span>
                  <code dir="ltr" className="block truncate text-xs">{i.snippet}</code>
                  <span className="text-sm">الإصلاح: <b dir="auto">{i.fix}</b></span>
                </li>))}
              {issues.length === 0 && <li className="text-xl font-bold text-green-700">✅ مفيش أخطاء RTL. شغل نضيف.</li>}
            </ul>
          </div>
        </div>
      </section>

      <section id="mistakes" className="bg-[#16130e] px-6 py-14 text-[#f7f0e1] md:px-16">
        <h2 className="text-4xl font-black">الخمس غلطات — قبل / بعد</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {MISTAKES.map(m => (
            <article key={m.n} className="rounded-3xl bg-[#f7f0e1] p-6 text-[#16130e]">
              <p className="text-5xl font-black text-[#e63b2e]">{m.n}</p>
              <h3 className="mt-2 text-2xl font-black">{m.title}</h3>
              <p dir="ltr" className="text-start font-bold text-[#1d4ed8]">{m.en}</p>
              <p className="mt-3 font-bold text-[#e63b2e]">❌ قبل</p>
              <pre dir="ltr" className="overflow-x-auto rounded-xl bg-red-50 p-3 text-start text-xs leading-5">{m.bad}</pre>
              <p className="mt-3 font-bold text-green-700">✅ بعد</p>
              <pre dir="ltr" className="overflow-x-auto rounded-xl bg-green-50 p-3 text-start text-xs leading-5">{m.good}</pre>
              <p className="mt-3">{m.note}</p>
            </article>))}
        </div>
      </section>

      <section className="px-6 py-14 md:px-16">
        <h2 className="text-4xl font-black">✅ قائمة الفحص التفاعلية</h2>
        <p className="mt-2 text-lg">خلصت {toArabicDigits(done.filter(Boolean).length)} من {toArabicDigits(CHECKLIST.length)}</p>
        <div className="mt-4 h-4 overflow-hidden rounded-full bg-black/10"><div className="h-full bg-[#1d4ed8] transition-all" style={{ width: `${done.filter(Boolean).length / CHECKLIST.length * 100}%` }} /></div>
        <ul className="mt-6 grid gap-3 md:grid-cols-2">
          {CHECKLIST.map((c, i) => (
            <li key={c}><label className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-4 font-bold ${done[i] ? "border-green-700 bg-green-50 line-through" : "border-[#16130e] bg-white"}`}>
              <input type="checkbox" checked={done[i]} onChange={() => setDone(done.map((d, k) => k === i ? !d : d))} className="h-5 w-5 accent-[#e63b2e]" />{c}</label></li>))}
        </ul>
      </section>

      <section className="halftone px-6 py-14 md:px-16">
        <h2 className="text-4xl font-black">🧩 مكونات RTL جاهزة + قوة arabic-intl</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl border-2 border-[#16130e] bg-white p-6">
            <h3 className="text-xl font-black">بطاقة سعر</h3>
            <p className="mt-2 text-4xl font-black text-[#e63b2e]"><bdi>{toArabicDigits(amount.toLocaleString("en-US"))}</bdi> جنيه</p>
            <p>{currencyToWords(amount, "EGP")}</p>
            <input type="range" min={100} max={100000} step={100} value={amount} onChange={e => setAmount(+e.target.value)} className="mt-4 w-full accent-[#e63b2e]" />
            <p className="text-sm">التفقيط من arabic-intl: {numberToArabicWords(amount)}</p>
          </div>
          <div className="rounded-3xl border-2 border-[#16130e] bg-white p-6">
            <h3 className="text-xl font-black">فرز عربي صحيح</h3>
            <ul className="mt-2 list-disc ps-6">{sortArabic(["يوسف", "أحمد", "إبراهيم", "آية", "مريم", "خالد"]).map(n => <li key={n}>{n}</li>)}</ul>
            <p className="text-sm">ترتيب يحترم الهمزات والألفات، مش ترتيب يونيكود الخام.</p>
          </div>
          <div className="rounded-3xl border-2 border-[#16130e] bg-white p-6">
            <h3 className="text-xl font-black">فورم عربي صح</h3>
            <label className="mt-2 block font-bold">البريد الإلكتروني<input dir="ltr" type="email" placeholder="you@example.com" className="mt-1 w-full rounded-xl border-2 border-[#16130e] p-3 text-start" /></label>
            <label className="mt-3 block font-bold">اسمك<input dir="auto" placeholder="اكتب بأي لغة" className="mt-1 w-full rounded-xl border-2 border-[#16130e] p-3" /></label>
            <button className="mt-4 w-full rounded-full bg-[#1d4ed8] py-3 font-black text-white">إرسال ←</button>
          </div>
        </div>
      </section>
      <footer className="bg-[#e63b2e] px-6 py-8 font-bold text-white md:px-16">اتعمل عربي أولًا بواسطة معتز محمد — مكتبة arabic-intl على npm وGitHub. أي غلطة RTL بتشوفها أكتر في المواقع العربية؟</footer>
    </main>
  );
}
