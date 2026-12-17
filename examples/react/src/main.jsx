import { createRoot } from "react-dom/client";
import { InvoiceCard } from "./InvoiceCard.jsx";

const root = createRoot(document.getElementById("root"));
root.render(
  <InvoiceCard
    customer="مريم عبد الرحمن"
    phone="01012345678"
    total={1500.75}
    dueDate="2026-12-17"
    items={[
      { name: "اشتراك شهري", amount: 1200 },
      { name: "دعم فني", amount: 300.75 },
    ]}
  />,
);
