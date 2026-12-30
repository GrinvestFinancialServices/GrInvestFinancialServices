import { Figtree, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { shareImage } from "@/lib/seo";
import { site } from "@/lib/site";
import { getSettings } from "@/lib/server/settings";

const sans = Figtree({ subsets: ["latin"], variable: "--font-sans-src", display: "swap" });
const serif = Source_Serif_4({
  subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"],
  variable: "--font-serif-src", display: "swap",
});

const metadata = {
  metadataBase: new URL(site.url),
  title: { default: "GRINVEST | Mutual Funds, SIP, Insurance & Wealth Planning", template: "%s | GRINVEST" },
  description:
    "Mutual funds, SIP, insurance, retirement and corporate financial planning for individuals, families and organizations.",
  // Title and description come from each page. "./" is the address of the page itself.
  openGraph: { siteName: "GRINVEST", locale: "en_IN", type: "website", url: "./", images: [{ url: shareImage, width: 1200, height: 630, alt: site.name }] },
  twitter: { card: "summary_large_image" },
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
