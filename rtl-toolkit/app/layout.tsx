import "./globals.css";
export const metadata = { title: "عربي أولًا — أدوات RTL | arabic-intl", description: "فاحص أخطاء RTL وأمثلة قبل/بعد ومكونات جاهزة، مبني على مكتبة arabic-intl" };
const NAV = [["/", "الرئيسية"], ["/playground", "Playground"], ["/components", "المكونات"], ["/docs", "التوثيق"]];
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl"><body>
      <nav className="sticky top-0 z-10 flex flex-wrap items-center gap-2 border-b-2 border-[#16130e] bg-[#f7f0e1]/95 px-6 py-3 font-black md:px-16">
        <a href="/" className="me-4 text-xl">عربي أولًا <span dir="ltr" className="text-[#e63b2e]">RTL Toolkit</span></a>
        {NAV.map(([href, label]) => <a key={href} href={href} className="rounded-full border-2 border-[#16130e] px-4 py-1 hover:bg-[#16130e] hover:text-[#f7f0e1]">{label}</a>)}
        <a href="https://github.com/moatazsmohamed/arabic-intl" dir="ltr" className="ms-auto rounded-full bg-[#1d4ed8] px-4 py-1 text-white">GitHub ↗</a>
      </nav>
      {children}
    </body></html>
  );
}
