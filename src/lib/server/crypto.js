import crypto from "node:crypto";

// Everything secret is derived from APP_SECRET, which lives only in the server's environment.
export const configured = () => (process.env.APP_SECRET || "").length >= 32;

function key(purpose) {
  if (!configured()) throw new Error("APP_SECRET is missing or shorter than 32 characters");
  return Buffer.from(crypto.hkdfSync("sha256", process.env.APP_SECRET, "grinvest", purpose, 32));
}

/** AES-256-GCM. The purpose keeps values of one kind from being used as another. */
export function seal(text, purpose) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", key(purpose), iv);
  const body = Buffer.concat([c.update(text, "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]).toString("base64");
}
/** The same as open(), but for files: seal() also takes a Buffer. */
export function openBytes(sealed, purpose) {
  const b = Buffer.from(sealed, "base64"), d = crypto.createDecipheriv("aes-256-gcm", key(purpose), b.subarray(0, 12), { authTagLength: 16 });
  d.setAuthTag(b.subarray(12, 28));
  return Buffer.concat([d.update(b.subarray(28)), d.final()]);
}
export const open = (sealed, purpose) => openBytes(sealed, purpose).toString("utf8");

export const token = () => crypto.randomBytes(32).toString("base64url");
export const sha = (v) => crypto.createHash("sha256").update(v).digest("hex");
/** One-way label for an IP address, so raw addresses are never stored. */
export const label = (v) => (configured() ? crypto.createHmac("sha256", key("label")).update(String(v)).digest("hex").slice(0, 32) : sha(String(v)).slice(0, 32));

/** Compares two texts without showing by time how much of them is the same. */
export const same = (a, b) => crypto.timingSafeEqual(crypto.createHash("sha256").update(String(a)).digest(), crypto.createHash("sha256").update(String(b)).digest());

const COST = { N: 32768, r: 8, p: 1, maxmem: 96 * 1024 * 1024 };
const scrypt = (pass, salt) => new Promise((ok, no) => crypto.scrypt(pass.normalize("NFKC"), salt, 64, COST, (e, k) => (e ? no(e) : ok(k))));
export async function hashPassword(pass) {
  const salt = crypto.randomBytes(16);
  return `scrypt$${salt.toString("base64")}$${(await scrypt(pass, salt)).toString("base64")}`;
}
export async function checkPassword(pass, stored) {
  // Do the same work for unknown accounts, so timing does not reveal which emails exist.
  const [, salt, hash] = (stored || `scrypt$${Buffer.alloc(16).toString("base64")}$${Buffer.alloc(64).toString("base64")}`).split("$");
  const same = crypto.timingSafeEqual(await scrypt(pass, Buffer.from(salt, "base64")), Buffer.from(hash, "base64"));
  return Boolean(stored) && same;
}
export const passwordProblem = (p) => (typeof p !== "string" || p.length < 12 ? "Use at least 12 characters." : p.length > 200 ? "Use 200 characters or fewer." : new Set(p).size < 6 ? "This password is too simple." : null);

// Two-factor codes (TOTP, RFC 6238), compatible with Google Authenticator and similar apps.
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
export const newTotpSecret = () => Array.from(crypto.randomBytes(32), (b) => B32[b & 31]).join("");
export function totpAt(secret, step) {
  const bits = [...secret].map((c) => B32.indexOf(c).toString(2).padStart(5, "0")).join("");
  const raw = Buffer.from((bits.match(/.{8}/g) || []).map((b) => parseInt(b, 2)));
  const msg = Buffer.alloc(8); msg.writeBigUInt64BE(BigInt(step));
  const h = crypto.createHmac("sha1", raw).update(msg).digest(), o = h[19] & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}
/** Returns the matching time step, or 0. Steps up to lastStep were already used and are refused. */
export function checkTotp(secret, code, lastStep = 0, now = Date.now()) {
  const step = Math.floor(now / 30_000);
  if (!/^\d{6}$/.test(code)) return 0;
  for (const s of [step, step - 1, step + 1]) if (s > lastStep && crypto.timingSafeEqual(Buffer.from(totpAt(secret, s)), Buffer.from(code))) return s;
  return 0;
}
