import { KeyRound, UserMinus, UserPlus, UsersRound } from "lucide-react";
import { ActionForm } from "@/components/admin/Form";
import { box } from "@/components/admin/box";
import { Badge, Box, Head, Title } from "@/components/admin/Parts";
import { listUsers, requireUser, twoStep } from "@/lib/server/auth";
import { longDate } from "@/lib/format";
import { addUserAction, removeUserAction, resetUserAction } from "../../actions";

export const metadata = { title: "Team" };
const New = ({ label = "Their first password (at least 12 characters)" }) => <label className="block"><b className="text-navy">{label}</b><input type="password" name="password" autoComplete="new-password" maxLength={200} required className={box} /></label>;
const Mine = () => <label className="block"><b className="text-navy">Your own password, to confirm</b><input type="password" name="mine" autoComplete="off" maxLength={200} required className={box} /></label>;

export default async function TeamPage() {
  const me = await requireUser("owner"), list = await listUsers();
  return (<>
    <Title icon={UsersRound} text="People who can sign in here. Give each person their own account, and remove it when they leave.">Team</Title>
    <ul className="space-y-4">{list.map((u) => (
      <li key={u.id}><Box>
        <div className="flex flex-wrap items-center gap-4"><span aria-hidden="true" className="tile grid size-12 place-items-center rounded-full text-[1.2rem] font-extrabold">{u.name[0].toUpperCase()}</span><div className="min-w-0"><h2 className="text-[1.2rem] font-extrabold break-words text-navy">{u.name}{u.id === me.id && " (you)"}</h2><p className="font-medium break-all">{u.email} · since {longDate(u.created)}</p></div>
          <div className="flex flex-wrap gap-2 sm:ml-auto"><Badge look="draft">{u.role === "owner" ? "Owner" : "Editor"}</Badge>{twoStep() && <Badge look={u.two_step ? "approved" : "warn"}>{u.two_step ? "Two-step sign-in on" : "Not signed in yet"}</Badge>}</div></div>
        {u.id !== me.id && <div className="mt-5 grid items-start gap-3 lg:grid-cols-2">
          <details className="fold rounded-xl bg-[#f7f6fc] px-4 py-3"><summary className="cursor-pointer font-bold text-navy"><span className="flex items-center gap-2.5"><KeyRound className="size-[1.1rem] text-gold" />Reset sign-in</span></summary><p className="mt-2 font-medium">Use this for a forgotten password{twoStep() && " or a lost phone"}.</p><ActionForm action={resetUserAction} submit="Reset" clear className="mt-3 space-y-4"><input type="hidden" name="id" value={u.id} /><New label="New password (at least 12 characters)" /><Mine /></ActionForm></details>
          <details className="fold rounded-xl bg-[#f7f6fc] px-4 py-3"><summary className="cursor-pointer font-bold text-navy"><span className="flex items-center gap-2.5"><UserMinus className="size-[1.1rem] text-[#b02a20]" />Remove</span></summary><p className="mt-2 font-medium">This person is signed out at once. Their articles and the activity log stay.</p><ActionForm action={removeUserAction} submit="Remove This Person" className="mt-3"><input type="hidden" name="id" value={u.id} /><Mine /></ActionForm></details>
        </div>}
      </Box></li>))}</ul>
    <Box className="mt-8"><Head icon={UserPlus}>Add a person</Head>
      <ActionForm action={addUserAction} submit="Add Person" clear><div className="grid gap-5 sm:grid-cols-2">
        <label><b className="text-navy">Name</b><input name="name" maxLength={60} required autoComplete="off" className={box} /></label>
        <label><b className="text-navy">Email</b><input name="email" type="email" maxLength={120} required autoComplete="off" className={box} /></label>
        <label className="sm:col-span-2"><b className="text-navy">Role</b><select name="role" defaultValue="editor" className={box}><option value="editor">Editor: blog, reviews and FAQs</option><option value="owner">Owner: everything, including enquiries, settings and team</option></select></label>
        <New /><Mine /></div></ActionForm></Box>
  </>);
}
