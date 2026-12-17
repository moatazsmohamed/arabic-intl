import { createFormatter, currencyToWords, formatPhone } from "arabic-intl";

/**
 * An invoice card in React.
 *
 * Everything Arabic about it comes from the formatter: the currency, the amount in
 * words, the due date in both calendars, and the customer's phone in local form. The
 * formatter is created once per render; it is cheap, and it caches its `Intl` objects.
 */
export function InvoiceCard({ customer, phone, total, dueDate, items }) {
  const f = createFormatter({ timeZone: "Africa/Cairo", currency: "EGP", gender: "female" });

  return (
    <section dir="rtl" style={{ fontFamily: "system-ui, sans-serif", maxWidth: 420 }}>
      <h2 style={{ margin: "0 0 4px" }}>{f.address(customer)}</h2>
      <p style={{ margin: "0 0 12px", color: "#666" }}>{formatPhone(phone)}</p>

      <ul style={{ listStyle: "none", padding: 0, margin: "0 0 12px" }}>
        {items.map((item) => (
          <li key={item.name} style={{ display: "flex", justifyContent: "space-between" }}>
            <span>{item.name}</span>
            <span>{f.currency(item.amount)}</span>
          </li>
        ))}
      </ul>

      <p style={{ fontWeight: 700, margin: "0 0 4px" }}>الإجمالي: {f.currency(total)}</p>
      <p style={{ margin: "0 0 12px" }}>{currencyToWords(total, "EGP", { fractions: true })}</p>

      <p style={{ margin: 0, color: "#666" }}>
        الاستحقاق: {f.date(dueDate)} · {f.hijri(dueDate)}
      </p>
      <p style={{ margin: 0, color: "#666" }}>{f.relative(dueDate, "2026-12-12T09:00:00Z")}</p>
    </section>
  );
}
