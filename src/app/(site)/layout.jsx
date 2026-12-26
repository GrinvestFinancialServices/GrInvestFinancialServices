import Shell from "@/components/Shell";

// Pages are prepared in advance and refreshed every five minutes, or at once after a change in the admin panel.
export const revalidate = 300;

export default function SiteLayout({ children }) {
  return <Shell>{children}</Shell>;
}
