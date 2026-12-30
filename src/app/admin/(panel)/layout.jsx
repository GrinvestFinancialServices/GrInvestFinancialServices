import Frame from "@/components/admin/Frame";
import { requireUser } from "@/lib/server/auth";
import { pageMenu } from "@/lib/content/pages";
import { indiaDay } from "@/lib/booking";
import { first } from "@/lib/server/db";
import { signOutAction } from "../actions";

export default async function PanelLayout({ children }) {
  const { name, role } = await requireUser(), { n, waiting, fresh } = await first("SELECT (SELECT COUNT(*) FROM reviews WHERE status='pending') n, (SELECT COUNT(*) FROM appointments WHERE status='requested' AND day >= ?) waiting, (SELECT COUNT(*) FROM service_requests WHERE status='new') fresh", [indiaDay(Date.now())]);
  return <Frame user={{ name, role }} counts={{ "/admin/reviews": n, "/admin/appointments": waiting, "/admin/service-requests": fresh }} pages={pageMenu.filter((p) => !p.owner || role === "owner")} signOut={signOutAction}>{children}</Frame>;
}
