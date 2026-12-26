import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { checkPassword, checkTotp, hashPassword, newTotpSecret, open, passwordProblem, seal, sha, token } from "./crypto";
import { audit, first, query, tooMany } from "./db";
import { visitor } from "./request";

// Admin sign-in with email and password. Only a hash of the session token is stored.
// ADMIN_TWO_STEP=on also asks for a code from an authenticator app.
export const twoStep = () => process.env.ADMIN_TWO_STEP === "on";
const secure = process.env.NODE_ENV === "production";
const COOKIE = secure ? "__Host-grinvest-admin" : "grinvest-admin";
const MIN = 60_000, IDLE = 30 * MIN, LIFE = 12 * 60 * MIN, HALF_WAY = 10 * MIN;

async function start(userId, stage, pending = null) {
  const jar = await cookies(), old = jar.get(COOKIE)?.value, value = token(), now = Date.now();
  if (old) await query("DELETE FROM sessions WHERE id = ?", [sha(old)]);
  await query("INSERT INTO sessions (id,user_id,stage,pending,created,seen) VALUES (?,?,?,?,?,?)", [sha(value), userId, stage, pending, now, now]);
  jar.set(COOKIE, value, { httpOnly: true, secure, sameSite: "strict", path: "/", maxAge: LIFE / 1000 });
}

const readSession = cache(async () => {
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value || value.length > 100) return null;
  const s = await first("SELECT s.id sid, s.stage, s.pending, s.created, s.seen, u.id, u.email, u.name, u.role, u.totp, u.totp_step FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = ?", [sha(value)]);
  if (!s) return null;
  const now = Date.now();
  if (now - s.created > (s.stage === "full" ? LIFE : HALF_WAY) || now - s.seen > IDLE) {
    await query("DELETE FROM sessions WHERE id = ?", [s.sid]);
    return null;
  }
  if (now - s.seen > MIN) await query("UPDATE sessions SET seen = ? WHERE id = ?", [now, s.sid]);
  return s;
});

/** The signed-in admin after both steps, or null. */
export const currentUser = cache(async () => {
  const s = await readSession();
  return s?.stage === "full" ? { sid: s.sid, id: s.id, email: s.email, name: s.name, role: s.role } : null;
});

/** Every admin page and every admin action calls this first. */
export async function requireUser(role) {
  const user = await currentUser();
  if (!user) redirect("/admin/login");
  if (role === "owner" && user.role !== "owner") notFound();
  return user;
}

/** Which step the login page must show: "password", "code" or "enrol" with the new secret. */
export async function loginStep() {
  const s = await readSession();
  if (!s) return { step: "password" };
  if (s.stage === "full") return { step: "done" };
  // A sign-in that was left half-way while the code was still needed starts again with the password.
  if (!twoStep()) return { step: "password" };
  return s.stage === "enrol" ? { step: "enrol", email: s.email, secret: open(s.pending, "totp") } : { step: "code" };
}

const wait = "Too many attempts. Please wait 15 minutes and try again.";

export async function signIn(email, pass) {
  const mail = String(email || "").trim().toLowerCase().slice(0, 120), word = String(pass || "").slice(0, 200);
  if (!mail || !word) return "Please enter your email and password.";
  if (await tooMany(`login:ip:${visitor(await headers())}`, 10, 15 * MIN) || await tooMany(`login:user:${sha(mail)}`, 20, 15 * MIN)) return wait;
  const user = await first("SELECT * FROM users WHERE email = ?", [mail]);
  if (!(await checkPassword(word, user?.pass))) {
    await audit(user ? user.email : "unknown", "sign-in failed", "password");
    return "The email or password is not correct.";
  }
  if (!twoStep()) {
    await start(user.id, "full");
    await audit(user.email, "signed in", "password only");
    return null;
  }
  await start(user.id, user.totp ? "code" : "enrol", user.totp ? null : seal(newTotpSecret(), "totp"));
  return null;
}

/** Second step. On the first sign-in, a correct code also saves the authenticator app. */
export async function confirmCode(raw) {
  const s = await readSession(), code = String(raw || "").replace(/\s/g, "");
  if (!s || s.stage === "full") return "Your sign-in has expired. Please start again.";
  if (await tooMany(`code:${s.id}`, 8, 15 * MIN)) return wait;
  const enrol = s.stage === "enrol", step = checkTotp(open(enrol ? s.pending : s.totp, "totp"), code, enrol ? 0 : s.totp_step);
  // The condition in the update makes sure that each code works only once.
  const used = step && (enrol
    ? await query("UPDATE users SET totp = ?, totp_step = ? WHERE id = ? AND totp IS NULL", [s.pending, step, s.id])
    : await query("UPDATE users SET totp_step = ? WHERE id = ? AND totp_step < ?", [step, s.id, step]));
  if (!used || used.changes !== 1) {
    await audit(s.email, "sign-in failed", "code");
    return "This code is not correct. Please use the newest code from your app.";
  }
  await start(s.id, "full");
  await audit(s.email, enrol ? "signed in, two-step sign-in set up" : "signed in");
  return null;
}

export async function signOut() {
  const jar = await cookies(), value = jar.get(COOKIE)?.value;
  if (value) await query("DELETE FROM sessions WHERE id = ?", [sha(value)]);
  jar.set(COOKIE, "", { httpOnly: true, secure, sameSite: "strict", path: "/", maxAge: 0 });
}

/** Asks for the password again before a sensitive change. Returns a problem or null. */
async function askAgain(user, pass) {
  if (await tooMany(`password:${user.id}`, 8, 15 * MIN)) return wait;
  const row = await first("SELECT pass FROM users WHERE id = ?", [user.id]);
  return (await checkPassword(String(pass || "").slice(0, 200), row?.pass)) ? null : "Your current password is not correct.";
}

export async function changePassword(user, oldPass, newPass) {
  const denied = await askAgain(user, oldPass);
  if (denied) return denied;
  const problem = passwordProblem(newPass);
  if (problem) return problem;
  await query("UPDATE users SET pass = ? WHERE id = ?", [await hashPassword(newPass), user.id]);
  await query("DELETE FROM sessions WHERE user_id = ? AND id <> ?", [user.id, user.sid]);
  await audit(user.email, "password changed", "other sessions signed out");
  return null;
}

// Team members
export const listUsers = () => query("SELECT id,name,email,role,created,CASE WHEN totp IS NULL THEN 0 ELSE 1 END AS two_step FROM users ORDER BY id");

export async function addUser(owner, ownPass, { name, email, role, pass }) {
  const mail = String(email || "").trim().toLowerCase();
  if (name.length < 2 || name.length > 60) return "Please write a name.";
  if (mail.length > 120 || !/^[^\s@<>",;:]+@[^\s@<>",;:]+\.[a-z]{2,}$/i.test(mail)) return "Please enter a valid email.";
  if (!["owner", "editor"].includes(role)) return "Please choose a role.";
  const problem = passwordProblem(pass) || (await askAgain(owner, ownPass));
  if (problem) return problem;
  const r = await query("INSERT INTO users (email,name,role,pass,created) VALUES (?,?,?,?,?) ON CONFLICT (email) DO NOTHING", [mail, name, role, await hashPassword(pass), new Date().toISOString()]);
  if (r.changes !== 1) return "A person with this email already exists.";
  await audit(owner.email, "team member added", `${mail}, ${role}`);
  return null;
}
async function member(owner, ownPass, id) {
  const problem = await askAgain(owner, ownPass);
  if (problem) return { problem };
  if (id === owner.id) return { problem: "For your own account, use My Account." };
  const row = await first("SELECT id,email FROM users WHERE id = ?", [id]);
  return row ? { row } : { problem: "This person was not found." };
}
/** New password, new two-step setup, and signed out everywhere. */
export async function resetUser(owner, ownPass, id, pass) {
  const { problem, row } = passwordProblem(pass) ? { problem: passwordProblem(pass) } : await member(owner, ownPass, id);
  if (problem) return problem;
  await query("DELETE FROM sessions WHERE user_id = ?", [id]);
  await query("UPDATE users SET pass = ?, totp = NULL, totp_step = 0 WHERE id = ?", [await hashPassword(pass), id]);
  await query("DELETE FROM sessions WHERE user_id = ?", [id]);
  await audit(owner.email, "sign-in reset", row.email);
  return null;
}
export async function removeUser(owner, ownPass, id) {
  const { problem, row } = await member(owner, ownPass, id);
  if (problem) return problem;
  await query("DELETE FROM sessions WHERE user_id = ?", [id]);
  await query("DELETE FROM users WHERE id = ?", [id]);
  await audit(owner.email, "team member removed", row.email);
  return null;
}
