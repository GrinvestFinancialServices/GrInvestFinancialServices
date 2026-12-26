// Manages admin sign-ins from the server's own command line. See README.md.
import readline from "node:readline/promises";
import { Writable } from "node:stream";
import { hashPassword, passwordProblem } from "../src/lib/server/crypto.js";
import { connect } from "../src/lib/server/driver.js";

let hide = false;
const out = new Writable({ write(chunk, _, done) { if (!hide) process.stdout.write(chunk); done(); } });
const rl = readline.createInterface({ input: process.stdin, output: out, terminal: Boolean(process.stdin.isTTY) });
const lines = process.stdin.isTTY ? null : rl[Symbol.asyncIterator]();
const ask = async (text, secret) => {
  if (lines) { process.stdout.write(text); return ((await lines.next()).value ?? "").trim(); }
  const answer = rl.question(text); // shows the question first; only the typing after it is hidden
  hide = Boolean(secret);
  const v = await answer;
  if (secret) process.stdout.write("\n");
  hide = false;
  return secret ? v : v.trim();
};
const stop = (text) => { console.error(text); process.exit(1); };
const newPassword = async () => {
  for (let i = 0; i < 3; i++) {
    const a = await ask("New password (at least 12 characters, not shown while you type): ", true), problem = passwordProblem(a);
    if (problem) { console.log(problem); continue; }
    if (a === (await ask("The same password again: ", true))) return a;
    console.log("The two passwords are not the same.");
  }
  stop("Nothing was changed.");
};

const command = process.argv[2], db = await connect();
const log = (action, detail) => db.query("INSERT INTO audit (at,who,action,detail) VALUES (?,?,?,?)", [new Date().toISOString(), "command line", action, detail]);
const find = async () => {
  const email = (await ask("Email: ")).toLowerCase(), [u] = (await db.query("SELECT id,email FROM users WHERE email = ?", [email])).rows;
  return u || stop("No admin has this email.");
};
const signOut = (id) => db.query("DELETE FROM sessions WHERE user_id = ?", [id]);

if (command === "add") {
  // Short form, with ADMIN_EMAIL in .env or as "add <email> <name>": asks only for the password and makes an owner.
  const [argEmail, ...argName] = process.argv.slice(3), fromEnv = !argEmail && process.env.ADMIN_EMAIL && !(await db.query("SELECT 1 AS x FROM users LIMIT 1")).rows.length;
  const givenEmail = fromEnv ? process.env.ADMIN_EMAIL : argEmail, givenName = fromEnv ? ["GRINVEST Admin"] : argName, short = Boolean(givenEmail && givenName.length);
  if (short) console.log(`New owner: ${givenName.join(" ")}, ${givenEmail}`);
  const name = short ? givenName.join(" ") : await ask("Name: "), email = (short ? givenEmail : await ask("Email: ")).toLowerCase();
  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(email)) stop("Please enter a name and a valid email.");
  const role = short ? "owner" : (await ask("Role, owner or editor [owner]: ")) || "owner";
  if (!["owner", "editor"].includes(role)) stop("The role must be owner or editor.");
  if ((await db.query("SELECT 1 AS x FROM users WHERE email = ?", [email])).rows.length) stop("This email already exists.");
  await db.query("INSERT INTO users (email,name,role,pass,created) VALUES (?,?,?,?,?)", [email, name, role, await hashPassword(await newPassword()), new Date().toISOString()]);
  await log("team member added", `${email}, ${role}`);
  console.log(`Added. Sign in at /admin with ${email}.${process.env.ADMIN_TWO_STEP !== "on" ? "" : " The first sign-in shows a QR code for an authenticator app."}`);
} else if (command === "password") {
  const u = await find();
  await db.query("UPDATE users SET pass = ? WHERE id = ?", [await hashPassword(await newPassword()), u.id]);
  await signOut(u.id); await log("password changed", u.email);
  console.log("The password is changed.");
} else if (command === "reset-2fa") {
  const u = await find();
  await db.query("UPDATE users SET totp = NULL, totp_step = 0 WHERE id = ?", [u.id]);
  await signOut(u.id); await log("two-step sign-in reset", u.email);
  console.log("Done. The next sign-in shows a new QR code.");
} else if (command === "list") {
  console.table((await db.query("SELECT name,email,role,CASE WHEN totp IS NULL THEN 'not yet' ELSE 'on' END AS two_step FROM users ORDER BY id")).rows);
} else {
  console.log("Use: npm run admin -- add | list | password | reset-2fa");
}
rl.close();
await db.close();
