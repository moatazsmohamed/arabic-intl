"use client";

import { PriceTag, ArabicDate, PhoneInput, BidiText } from "@/components/rtl";

const SNIPPETS: [string, string][] = [
  ["PriceTag", `export function PriceTag({ amount }) {\n  return <div><bdi>{toArabicDigits(amount)}</bdi> جنيه\n    <p>{currencyToWords(amount, "EGP")}</p></div>;\n}`],
  ["ArabicDate", `export function ArabicDate({ date }) {\n  return <p>{new Intl.DateTimeFormat("ar-EG",{dateStyle:"full"}).format(date)}\n    — {hijriDate(date)}</p>;\n}`],
  ["PhoneInput", `<label>رقم الموبايل\n  <input dir="ltr" type="tel" placeholder="01xxxxxxxxx" />\n</label>`],
  ["BidiText", `export function BidiText({ children }) {\n  return <bdi>{children}</bdi>;\n}`],
];

export default function Components() {
  return (
    <main className="min-h-screen px-6 py-14 md:px-16">
      <h1 className="text-5xl font-black">مكونات RTL جاهزة</h1>
      <p className="mt-3 max-w-2xl text-xl">أربعة مكونات React عربي أولًا، حية قدامك وبكودها جاهز للنسخ في مشروعك.</p>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <article className="rounded-3xl border-2 border-[#16130e] bg-white p-6"><h2 className="mb-3 text-2xl font-black" dir="ltr">PriceTag</h2><PriceTag amount={1500} /></article>
        <article className="rounded-3xl border-2 border-[#16130e] bg-white p-6"><h2 className="mb-3 text-2xl font-black" dir="ltr">ArabicDate</h2><ArabicDate date={new Date()} /></article>
        <article className="rounded-3xl border-2 border-[#16130e] bg-white p-6"><h2 className="mb-3 text-2xl font-black" dir="ltr">PhoneInput</h2><PhoneInput /></article>
        <article className="rounded-3xl border-2 border-[#16130e] bg-white p-6"><h2 className="mb-3 text-2xl font-black" dir="ltr">BidiText</h2><p className="text-xl">السعر <BidiText>1,500 EGP</BidiText> والكود <BidiText>RTL-2026</BidiText> ثابتين جوه العربي.</p></article>
      </div>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {SNIPPETS.map(([name, code]) => (
          <article key={name} className="rounded-3xl bg-[#16130e] p-6 text-[#f7f0e1]">
            <h3 className="font-black" dir="ltr">{name}.tsx</h3>
            <pre dir="ltr" className="mt-3 overflow-x-auto text-start text-xs leading-5">{code}</pre>
          </article>
        ))}
      </div>
    </main>
  );
}
