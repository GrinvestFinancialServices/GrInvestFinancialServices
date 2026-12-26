import QRCode from "qrcode";
import { redirect } from "next/navigation";
import { Bot, Inbox, PenLine, ShieldCheck, Star } from "lucide-react";
import Logo from "@/components/Logo";
import { ActionForm } from "@/components/admin/Form";
import { box } from "@/components/admin/box";
import { configured } from "@/lib/server/crypto";
import { loginStep, twoStep } from "@/lib/server/auth";
import { codeAction, signInAction, signOutAction } from "../actions";

export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  const s = configured() ? await loginStep() : { step: "password" };
  if (s.step === "done") redirect("/admin");
  const qr = s.step === "enrol" && await QRCode.toDataURL(`otpauth://totp/${encodeURIComponent(`GRINVEST:${s.email}`)}?secret=${s.secret}&issuer=GRINVEST`, { margin: 1, width: 220, color: { dark: "#0d1440" } });
  const code = <label className="block"><b className="text-navy">6-digit code</b><input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} required autoFocus className={`${box} text-center text-[1.4rem] tracking-[0.3em]`} /></label>;
  return (
    <main id="main" className="grid min-h-dvh bg-white lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden overflow-hidden bg-linear-to-br from-navy via-navy-2 to-[#2c3a8c] p-14 text-white lg:flex lg:flex-col lg:justify-between">
        <span aria-hidden="true" className="absolute -right-28 -bottom-32 size-[30rem] rounded-full border-[4rem] border-gold-2/15" /><span aria-hidden="true" className="absolute -top-24 -left-24 size-72 rounded-full border-[2.4rem] border-white/6" />
        <p className="relative font-bold text-sand">GRINVEST Financial Services LLP</p>
        <div className="relative"><h2 className="max-w-[30rem] font-serif text-[3rem] leading-[1.1] font-extrabold tracking-[-0.02em]">Your website, in <span className="text-gold-2">your hands</span></h2>
          <ul className="mt-9 space-y-5 text-[1.12rem] font-medium">{[[Inbox, "Read every enquiry in one place"], [Star, "Approve client reviews before they go live"], [PenLine, "Write and publish articles"], [Bot, "Control the AI assistant and its limits"]].map(([Icon, t]) => <li key={t} className="flex items-center gap-4"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/10 text-gold-2"><Icon className="size-5" /></span>{t}</li>)}</ul></div>
        <p className="relative flex items-center gap-2 font-medium text-white/85"><ShieldCheck className="size-5 text-gold-2" /> {twoStep() ? "Protected by two-step sign-in" : "Only for the GRINVEST team"}</p>
      </section>
      <div className="grid place-items-center bg-linear-to-br from-[#fff7e6] via-[#faf8ff] to-[#e2ddf8] px-4 py-10">
      <div className="w-full max-w-[28rem] rounded-[1.6rem] border border-white bg-white p-7 shadow-lift md:p-9">
        <Logo />
        <h1 className="h2 mt-7 !text-[1.7rem]">{{ password: "Admin sign in", code: "Enter your code", enrol: "Set up two-step sign-in" }[s.step]}</h1>
        {s.step === "password" && (
          <ActionForm action={signInAction} submit={twoStep() ? "Continue" : "Sign In"} busy="Checking…" className="mt-5 space-y-4">
            <label className="block"><b className="text-navy">Email</b><input name="email" type="email" autoComplete="username" maxLength={120} required className={box} /></label>
            <label className="block"><b className="text-navy">Password</b><input name="password" type="password" autoComplete="current-password" maxLength={200} required className={box} /></label>
          </ActionForm>
        )}
        {s.step === "code" && <><p className="mt-2 font-medium">Open your authenticator app and type the code for GRINVEST.</p><ActionForm key="code" action={codeAction} submit="Sign In" busy="Checking…" className="mt-5">{code}</ActionForm></>}
        {s.step === "enrol" && (<>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 font-medium marker:font-bold"><li>Install Google Authenticator or a similar app on your phone.</li><li>Scan this QR code in the app.</li><li>Type the 6-digit code that the app shows.</li></ol>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="QR code for your authenticator app" width={220} height={220} className="mx-auto mt-4 rounded-xl border border-[#e4e3f0]" />
          <details className="mt-3 rounded-lg bg-[#f7f6fc] px-4 py-2.5"><summary className="cursor-pointer font-bold text-navy">I cannot scan the code</summary><p className="mt-2 font-mono text-[0.95rem] break-all">{s.secret}</p></details>
          <ActionForm key="enrol" action={codeAction} submit="Finish" busy="Checking…" className="mt-5">{code}</ActionForm>
        </>)}
        {s.step !== "password" && <form action={signOutAction} className="mt-4"><button type="submit" className="cursor-pointer font-bold text-navy underline underline-offset-4">Use another account</button></form>}
      </div>
      </div>
    </main>
  );
}
