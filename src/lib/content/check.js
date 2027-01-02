// Checks the values of one section from Admin > Website Pages. Nothing from the browser is stored without passing here.
const OWN = /^\/api\/media\/[a-f0-9]{32}$/;
export const mediaId = (src) => (typeof src === "string" && OWN.test(src) ? src.slice(11) : null);
const fail = (label, text) => { throw new Error(`${label}: ${text}`); };
const plain = (v) => String(v ?? "").replace(/\r/g, "").replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b\u2028\u2029\ufeff]/g, " ");

/** `known` are the pictures that belong to the website, `icons` the names of the icons. */
function value(f, raw, known, icons, label = f.label) {
  if (f.type === "pic") return known.has(raw) || mediaId(raw) ? raw : fail(label, raw ? "please choose the picture again." : "please upload or choose a picture.");
  if (f.type === "icon") return icons.has(raw) ? raw : fail(label, "please choose an icon.");
  if (f.type === "pick") return f.options.includes(raw) ? raw : fail(label, "please choose one.");
  if (f.type === "switch") return raw === true;
  if (f.type === "checks") {
    const ids = Array.isArray(raw) ? f.options.map(([id]) => id).filter((id) => raw.includes(id)) : fail(label, "please reload the page.");
    return ids.length <= f.most ? ids.sort((a, b) => raw.indexOf(a) - raw.indexOf(b)) : fail(label, `choose up to ${f.most}.`);
  }
  if (f.type === "lines") {
    if (!Array.isArray(raw) || raw.length > 60) fail(label, "please reload the page.");
    const list = raw.map((x) => plain(x).replace(/\s+/g, " ").trim()).filter(Boolean);
    if (!list.length || list.length > f.most) fail(label, `please write 1 to ${f.most} lines.`);
    if (list.some((x) => x.length > f.max)) fail(label, `use up to ${f.max} characters in a line.`);
    return list;
  }
  if (f.type === "many") {
    const [least, most] = f.fixed ? [f.def.length, f.def.length] : [f.least, f.most];
    if (!Array.isArray(raw) || raw.length < least || raw.length > most) fail(label, least === most ? `this list needs ${most} entries.` : `this list needs ${least} to ${most} entries.`);
    return raw.map((r, i) => Object.fromEntries(f.of.map((x) => [x.key, value(x, r?.[x.key], known, icons, `${label}, ${f.one} ${i + 1}, ${x.label}`)])));
  }
  if (f.type === "order") {
    const ids = Array.isArray(raw) ? raw.map((r) => r?.id) : [];
    if (ids.length !== f.def.length || new Set(ids).size !== ids.length || !f.def.every((d) => ids.includes(d.id))) fail(label, "please reload the page.");
    return raw.map((r) => ({ id: r.id, name: f.def.find((d) => d.id === r.id).name, on: r.on === true }));
  }
  if (typeof raw !== "string") fail(label, "please check this field.");
  let v = plain(raw);
  v = f.type === "line" || f.type === "url" ? v.replace(/\s+/g, " ").trim() : f.type === "head" ? v.split("\n").map((x) => x.replace(/\s+/g, " ").trim()).filter(Boolean).join("\n") : v.replace(/\n{3,}/g, "\n\n").trim();
  if (!v && !f.optional) fail(label, "please write something here.");
  if (v.length > f.max) fail(label, `use up to ${f.max} characters.`);
  if (!v) return v;
  if (f.type === "url") { let u; try { u = new URL(v); } catch { fail(label, "please paste the full https:// link."); } if (u.protocol !== "https:" || u.username || u.password) fail(label, "please paste the full https:// link."); return u.href; }
  return v;
}

const pictures = (f, v) => (f.type === "pic" ? [v] : f.type === "many" && Array.isArray(v) ? v.flatMap((r) => f.of.flatMap((x) => pictures(x, r?.[x.key]))) : []);
/** All pictures in the values of a section. */
export const picturesOf = (part, values) => part.fields.flatMap((f) => pictures(f, values?.[f.key])).filter(Boolean);

/** Returns { values } with every field, or { error }. */
export function checkSection(part, raw, { known, icons }) {
  if (!raw || typeof raw !== "object") return { error: "Please reload the page." };
  try {
    return { values: { ...Object.fromEntries(part.fields.map((f) => [f.key, value(f, raw[f.key], known, icons)])), ...(part.hide && { on: raw.on !== false }) } };
  } catch (e) { return { error: e.message }; }
}
/** Only what differs from the original. */
export const changes = (values, original) => Object.fromEntries(Object.entries(values).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(original[k])));

/** Puts the settings into {location}, {email}, {phone} and {officer}. */
export function fill(v, s) {
  if (typeof v === "string") return v.includes("{") ? v.replace(/tel:\{phone\}/g, `tel:${s.phone.replace(/\s/g, "")}`).replace(/\{(location|email|phone|officer)\}/g, (_, k) => s[k]) : v;
  if (Array.isArray(v)) return v.map((x) => fill(x, s));
  return v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fill(x, s)])) : v;
}
