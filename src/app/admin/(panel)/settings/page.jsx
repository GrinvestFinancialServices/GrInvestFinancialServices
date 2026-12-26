import { SlidersHorizontal } from "lucide-react";
import { ActionForm, Setting } from "@/components/admin/Form";
import { Box, Title } from "@/components/admin/Parts";
import { settingGroups } from "@/lib/settings";
import { requireUser } from "@/lib/server/auth";
import { getSettings } from "@/lib/server/settings";
import { settingsAction } from "../../actions";

export const metadata = { title: "Website settings" };

export default async function SettingsPage() {
  await requireUser("owner");
  const s = await getSettings();
  return (<>
    <Title icon={SlidersHorizontal} text="Changes appear on the website at once.">Website settings</Title>
    <div className="space-y-6">{settingGroups.map(([name, fields]) => <Box key={name}><h2 className="mb-4 text-[1.25rem] font-extrabold text-navy">{name}</h2><ActionForm action={settingsAction}><input type="hidden" name="group" value={name} /><div className="grid gap-5 sm:grid-cols-2">{fields.map((f) => <Setting key={f[0]} field={f} value={s[f[0]]} />)}</div></ActionForm></Box>)}</div>
  </>);
}
