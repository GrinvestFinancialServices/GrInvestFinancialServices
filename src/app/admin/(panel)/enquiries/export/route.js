import { csvFile } from "@/lib/csv";
import { isDay } from "@/lib/booking";
import { requireUser } from "@/lib/server/auth";
import { audit } from "@/lib/server/db";
import { exportEnquiries } from "@/lib/server/enquiries";

/** All enquiries as a CSV file that Excel opens. Only for the owner. */
export async function GET(request) {
  const user = await requireUser("owner"), q = new URL(request.url).searchParams, day = (k) => (isDay(q.get(k)) ? q.get(k) : "");
  const from = day("from") && new Date(`${day("from")}T00:00:00+05:30`).toISOString(), to = day("to") ? new Date(Date.parse(`${day("to")}T00:00:00+05:30`) + 86_400_000).toISOString() : undefined;
  const rows = await exportEnquiries({ from, to, limit: 20_000 }), cols = ["lead_id", "received_at", "status", "source", "type", "category", "name", "mobile", "email", "company", "employees", "city", "experience", "message"];
  await audit(user.email, "enquiries exported", `${rows.length} rows`);
  const local = (iso) => new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
  return csvFile("grinvest-enquiries", [cols.map((c) => c.replace(/_/g, " ")), ...rows.map((r) => cols.map((c) => (c === "received_at" ? local(r[c]) : r[c])))]);
}
