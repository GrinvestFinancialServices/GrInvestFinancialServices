import { FileClock } from "lucide-react";
import { Box, Title, when } from "@/components/admin/Parts";
import { requireUser } from "@/lib/server/auth";
import { query } from "@/lib/server/db";

export const metadata = { title: "Activity Log" };

export default async function AuditPage() {
  await requireUser("owner");
  const list = await query("SELECT * FROM audit ORDER BY id DESC LIMIT 300");
  return (<>
    <Title icon={FileClock} text="The latest 300 sign-ins and changes. Entries are kept for one year and cannot be edited here.">Activity log</Title>
    <Box className="overflow-x-auto !p-0"><table className="w-full min-w-[38rem] text-left font-medium"><thead className="bg-[#eceaf8] text-navy"><tr>{["Time", "Person", "Action", "Details"].map((h) => <th key={h} scope="col" className="px-5 py-3">{h}</th>)}</tr></thead><tbody>{list.map((l) => <tr key={l.id} className="border-t border-[#ececf6]"><td className="px-5 py-2.5 whitespace-nowrap">{when(l.at)}</td><td className="px-5">{l.who}</td><td className="px-5 font-bold text-navy">{l.action}</td><td className="px-5 break-words">{l.detail}</td></tr>)}</tbody></table></Box>
  </>);
}
