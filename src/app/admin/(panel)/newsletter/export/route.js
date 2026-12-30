import { csvFile } from "@/lib/csv";
import { newsTopics } from "@/lib/newsletter";
import { requireUser } from "@/lib/server/auth";
import { audit } from "@/lib/server/db";
import { listSubscribers } from "@/lib/server/newsletter";

/** All confirmed subscribers as a CSV file. Only for the owner. */
export async function GET() {
  const user = await requireUser("owner"), list = await listSubscribers({ limit: 100_000 }), local = (iso) => new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
  await audit(user.email, "subscribers exported", `${list.length} rows`);
  return csvFile("grinvest-subscribers", [["email", "topics", "confirmed"], ...list.map((p) => [p.email, p.topics.map((t) => newsTopics[t]).join("; "), local(p.confirmed)])]);
}
