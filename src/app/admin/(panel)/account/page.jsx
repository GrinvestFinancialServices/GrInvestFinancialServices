import { UserRound } from "lucide-react";
import { ActionForm } from "@/components/admin/Form";
import { box } from "@/components/admin/box";
import { Box, Title } from "@/components/admin/Parts";
import { requireUser, twoStep } from "@/lib/server/auth";
import { passwordAction } from "../../actions";

export const metadata = { title: "My Account" };

export default async function AccountPage() {
  const user = await requireUser();
  return (<>
    <Title icon={UserRound} text={`${user.email}, ${user.role}`}>My account</Title>
    <div className="grid items-start gap-6 xl:grid-cols-2"><Box><h2 className="mb-4 text-[1.25rem] font-extrabold text-navy">Change password</h2>
      <ActionForm action={passwordAction} submit="Change Password" clear>
        <input type="email" name="email" autoComplete="username" defaultValue={user.email} readOnly hidden />
        <div className="space-y-4">{[["old", "Current password", "current-password"], ["next", "New password (at least 12 characters)", "new-password"], ["again", "New password again", "new-password"]].map(([n, l, a]) => <label key={n} className="block"><b className="text-navy">{l}</b><input type="password" name={n} autoComplete={a} maxLength={200} required className={box} /></label>)}</div>
      </ActionForm>
    </Box>
    <Box><h2 className="text-[1.25rem] font-extrabold text-navy">{twoStep() ? "Lost your phone?" : "Forgot your password?"}</h2><p className="mt-2 font-medium">Another owner can reset your sign-in on the Team page. If you are the only owner, the person who manages the server can do it with the command in README.md.</p><h2 className="mt-6 text-[1.25rem] font-extrabold text-navy">How long am I signed in?</h2><p className="mt-2 font-medium">You are signed out after 30 minutes without activity, and after 12 hours in any case.</p></Box></div>
  </>);
}
