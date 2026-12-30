import Header from "./Header";
import Footer from "./Footer";
import SiteProvider from "./SiteProvider";
import ChatWidget from "./ChatWidget";
import Analytics from "./Analytics";
import Tracker from "./Tracker";
import WhatsAppButton from "./WhatsAppButton";
import { MotionRoot } from "./Motion";
import { getSite } from "@/lib/server/settings";

// Everything around a public page: menu, footer, AI assistant and the cookie notice.
export default async function Shell({ children }) {
  const site = await getSite();
  return (
    <SiteProvider value={site}>
      <MotionRoot>
        <a href="#main" className="sr-only z-70 rounded-lg bg-navy px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to content</a>
        <Header />
        {children}
        <Footer />
        <WhatsAppButton />
        {site.aiOn && <ChatWidget />}
        <Tracker />
        {site.ga && <Analytics id={site.ga} />}
      </MotionRoot>
    </SiteProvider>
  );
}
