"use client";
import { useState } from "react";
import { numberToArabicWords, currencyToWords, hijriDate, formatPhone, arabicPlural, sortArabic, toArabicDigits, monthNames, bidiIsolate } from "arabic-intl";

function Card({ title, code, children }: { title: string; code: string; children: React.ReactNode }) {
  const [copied, setCopied] = useState(false);
  return (
    <article className="rounded-3xl border-2 border-[#16130e] bg-white p-6">
      <h2 className="text-2xl font-black">{title}</h2>
      <div className="mt-3 text-xl font-bold text-[#1d4ed8]">{children}</div>
      <pre dir="ltr" className="mt-4 overflow-x-auto rounded-xl bg-[#16130e] p-3 text-start text-xs leading-5 text-[#f7f0e1]">{code}</pre>
      <button onClick={() => { navigator.clipboard?.writeText(code); setCopied(true); }} className="mt-3 rounded-full bg-[#e63b2e] px-4 py-1 font-black text-white">{copied ? "اتنسخ ✅" : "انسخ الكود"}</button>
    </article>
  );
}

export default function Playground() {
  const [amount, setAmount] = useState(25000);
  const [count, setCount] = useState(5);
  const [phone, setPhone] = useState("01012345678");
  const [names, setNames] = useState("يوسف، أحمد، إبراهيم، آية، مريم، خالد");
  return (
    <main className="min-h-screen px-6 py-14 md:px-16">
      <h1 className="text-5xl font-black">Playground — <span dir="ltr" className="text-[#e63b2e]">arabic-intl</span> حي</h1>
      <p className="mt-3 max-w-2xl text-xl">كل دالة في المكتبة بمثال حي قابل للنسخ: تفقيط، هجري، هواتف، جمع، فرز، شهور، وعزل bidi.</p>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <Card title="التفقيط والعملة" code={`currencyToWords(${amount}, "EGP")`}>
          <input type="range" min={100} max={500000} step={100} value={amount} onChange={e => setAmount(+e.target.value)} className="w-full accent-[#e63b2e]" />
          <p><bdi>{toArabicDigits(amount.toLocaleString("en-US"))}</bdi> جنيه — {currencyToWords(amount, "EGP")}</p>
          <p className="text-base text-[#16130e]">{numberToArabicWords(amount)}</p>
        </Card>
        <Card title="التاريخ الهجري" code={`hijriDate(new Date())`}>
          <p>النهاردة هجري: {hijriDate(new Date())}</p>
          <p className="text-base text-[#16130e]">الشهور الهجرية: {monthNames({ calendar: "hijri" }).join("، ")}</p>
        </Card>
        <Card title="تنسيق الهاتف" code={`formatPhone("${phone}")`}>
          <input dir="ltr" value={phone} onChange={e => setPhone(e.target.value)} className="w-full rounded-xl border-2 border-[#16130e] p-3 text-start" />
          <p className="mt-2"><bdi>{formatPhone(phone)}</bdi></p>
        </Card>
        <Card title="الجمع العربي" code={`arabicPlural(${count}, { one: "منتج", two: "منتجان", few: "منتجات", many: "منتجًا", other: "منتج" })`}>
          <input type="range" min={0} max={120} value={count} onChange={e => setCount(+e.target.value)} className="w-full accent-[#e63b2e]" />
          <p>{toArabicDigits(count)} {arabicPlural(count, { one: "منتج", two: "منتجان", few: "منتجات", many: "منتجًا", other: "منتج" })} في السلة</p>
        </Card>
        <Card title="الفرز العربي" code={`sortArabic([${names.split("،").map(n => `"${n.trim()}"`).join(", ")}])`}>
          <input dir="auto" value={names} onChange={e => setNames(e.target.value)} className="w-full rounded-xl border-2 border-[#16130e] p-3" />
          <p className="mt-2">{sortArabic(names.split("،").map(n => n.trim()).filter(Boolean)).join(" ← ")}</p>
        </Card>
        <Card title="عزل bidi" code={`bidiIsolate("01012345678")`}>
          <p>اتصل على {bidiIsolate("01012345678")} أو ابعت على {bidiIsolate("reader@example.com")} في أي وقت</p>
          <p className="text-base text-[#16130e]">العزل بيمنع لخبطة الأرقام والإيميلات جوه النص العربي.</p>
        </Card>
      </div>
    </main>
  );
}
