import { createFormatter, currencyToWords, hijriParts, sortArabic } from "arabic-intl";

/**
 * A server component: the formatting runs on the server, so the page arrives already
 * in Arabic, with the customer's timezone and digit set applied.
 *
 * `next build` prerenders this page, which is how the example is tested: if the API
 * changes, the build fails.
 */
export default function Page() {
  const f = createFormatter({ timeZone: "Africa/Cairo", currency: "EGP" });
  const dueDate = "2026-12-17";
  const hijri = hijriParts(`${dueDate}T00:00:00Z`, { timeZone: "Africa/Cairo" });
  const customers = sortArabic(["زيد", "أحمد", "باسم", "مريم"]);
  const rows = [
    { name: "اشتراك شهري", amount: 1200 },
    { name: "دعم فني", amount: 300.75 },
  ];
  const total = rows.reduce((sum, row) => sum + row.amount, 0);

  return (
    <main>
      <h1>فاتورة {f.number(1042)}</h1>
      <p>
        {f.date(dueDate, "long")} · {hijri ? `${hijri.day} ${hijri.monthName} ${hijri.year} هـ` : ""} ·{" "}
        {f.relative(dueDate, "2026-12-12T09:00:00Z")}
      </p>

      <table cellPadding={6}>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <td>{row.name}</td>
              <td>{f.currency(row.amount)}</td>
            </tr>
          ))}
          <tr>
            <td>
              <strong>الإجمالي</strong>
            </td>
            <td>
              <strong>{f.currency(total)}</strong>
            </td>
          </tr>
        </tbody>
      </table>

      <p>{currencyToWords(total, "EGP", { fractions: true })}</p>
      <p>{f.list(customers)}</p>
      <p>{f.phone("01012345678", { style: "international" })}</p>
    </main>
  );
}
