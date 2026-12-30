import { site } from "@/lib/site";

/** Lets phones and computers install the website like an app. */
export default function manifest() {
  return {
    id: "/", name: site.name, short_name: "GRINVEST", description: "Mutual funds, SIP, insurance and financial planning tools.", start_url: "/", scope: "/", display: "standalone", background_color: "#ffffff", theme_color: "#0d1440", lang: "en-IN", categories: ["finance", "education"],
    icons: [["192", "any"], ["512", "any"], ["512", "maskable"]].map(([n, purpose]) => ({ src: `/images/app-${purpose === "maskable" ? "mask" : n}.png`, sizes: `${n}x${n}`, type: "image/png", purpose })),
    shortcuts: [["Calculators", "/calculators"], ["Mutual Fund NAV", "/mutual-funds"], ["Book a Free Consultation", "/book"]].map(([name, url]) => ({ name, url })),
  };
}
