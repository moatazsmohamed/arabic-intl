/**
 * A plain Node script: the invoice footer every Egyptian shop needs.
 *
 * Run it with `npm start` inside this folder. It prints the amount in figures, the
 * same amount in words (تفقيط), the due date in both calendars, and the customer's
 * phone in the form they recognise.
 */

import { createFormatter, currencyToWords } from "arabic-intl";

const f = createFormatter({ timeZone: "Africa/Cairo", currency: "EGP" });

export const invoice = {
  number: 1042,
  customer: "مريم عبد الرحمن",
  phone: "01012345678",
  total: 1500.75,
  dueDate: "2026-12-17",
  items: [
    { name: "اشتراك شهري", amount: 1200 },
    { name: "دعم فني", amount: 300.75 },
  ],
};

export function renderInvoice(data = invoice) {
  const lines = [
    `فاتورة رقم ${f.number(data.number)}`,
    `العميل: ${data.customer} · ${f.phone(data.phone)}`,
    "",
    ...data.items.map((item) => `${item.name.padEnd(16)} ${f.currency(item.amount)}`),
    "".padEnd(28, "-"),
    `الإجمالي${" ".repeat(8)}${f.currency(data.total)}`,
    `الإجمالي كتابةً: ${currencyToWords(data.total, "EGP", { fractions: true })}`,
    "",
    `تاريخ الاستحقاق: ${f.date(data.dueDate)} (${f.hijri(data.dueDate)})`,
    `بعد ${f.relative(data.dueDate, "2026-12-12T09:00:00Z")} من اليوم`,
    `آخر موعد: ${f.date(data.dueDate, "long")}`,
  ];
  return lines.join("\n");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(renderInvoice());
}
