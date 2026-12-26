"use client";
import { useState } from "react";
import { currencyToWords, hijriDate, toArabicDigits } from "arabic-intl";

// مكونات React جاهزة للنسخ — PriceTag / ArabicDate / PhoneInput / BidiText
export function PriceTag({ amount }: { amount: number }) {
  return <div className="rounded-2xl bg-[#f7f0e1] p-4"><p className="text-3xl font-black text-[#e63b2e]"><bdi>{toArabicDigits(amount.toLocaleString("en-US"))}</bdi> جنيه</p><p>{currencyToWords(amount, "EGP")}</p></div>;
}
export function ArabicDate({ date }: { date: Date }) {
  return <p className="font-bold">{new Intl.DateTimeFormat("ar-EG", { dateStyle: "full" }).format(date)} — {hijriDate(date)}</p>;
}
export function PhoneInput() {
  const [v, setV] = useState("");
  return <label className="block font-bold">رقم الموبايل<input dir="ltr" type="tel" value={v} onChange={e => setV(e.target.value)} placeholder="01xxxxxxxxx" className="mt-1 w-full rounded-xl border-2 border-[#16130e] p-3 text-start" /></label>;
}
export function BidiText({ children }: { children: string }) { return <bdi>{children}</bdi>; }

