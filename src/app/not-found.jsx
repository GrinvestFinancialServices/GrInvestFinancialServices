import Notice from "@/components/Notice";
import Shell from "@/components/Shell";
import { getContent } from "@/lib/server/settings";

export const metadata = { title: "Page not found", robots: { index: false } };

export default async function NotFound() {
  const { missing: c } = await getContent("shared");
  return <Shell><Notice kicker="404" title={c.title} accent={c.accent} text={c.text} picture={c.picture} /></Shell>;
}
