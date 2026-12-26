import { Figtree, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/site";
import { getSettings } from "@/lib/server/settings";

const sans = Figtree({ subsets: ["latin"], variable: "--font-sans-src", display: "swap" });
const serif = Source_Serif_4({
  subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"],
  variable: "--font-serif-src", display: "swap",
});

const metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | Wealth Management in East Delhi`, template: "%s | GRINVEST" },
  description:
    "Mutual funds, SIP, insurance, retirement and corporate financial planning for individuals, families and organizations in East Delhi and Delhi NCR.",
  openGraph: { title: site.name, siteName: "GRINVEST", locale: "en_IN", type: "website", images: ["/images/family.webp"] },
};

export async function generateMetadata() {
  const { gsc } = await getSettings();
  return { ...metadata, ...(gsc && { verification: { google: gsc } }) };
}

export const viewport = { themeColor: "#0d1440" };

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" className={`${sans.variable} ${serif.variable}`} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
