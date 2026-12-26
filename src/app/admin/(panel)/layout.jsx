import Frame from "@/components/admin/Frame";
import { requireUser } from "@/lib/server/auth";
import { pageMenu } from "@/lib/content/pages";
import { first } from "@/lib/server/db";
import { signOutAction } from "../actions";

export default async function PanelLayout({ children }) {
  const { name, role } = await requireUser(), { n } = await first("SELECT COUNT(*) n FROM reviews WHERE status='pending'");
  return <Frame user={{ name, role }} counts={{ "/admin/reviews": n }} pages={pageMenu.filter((p) => !p.owner || role === "owner")} signOut={signOutAction}>{children}</Frame>;
}
