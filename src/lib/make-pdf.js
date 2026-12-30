// Browser side of the PDF reports: loads the font and logo once, then builds and saves the file.
const base64 = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const bytes = new Uint8Array(await res.arrayBuffer());
  let s = "";
  for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(s);
};
let ready;
const files = () => (ready ??= Promise.all([base64("/fonts/report-Regular.ttf"), base64("/fonts/report-Bold.ttf"), base64("/images/logo-report.png")]).then(([regular, bold, logo]) => ({ regular, bold, logo: `data:image/png;base64,${logo}` })).catch((e) => { ready = null; throw e; }));
export const contactOf = (site) => ({ name: site.name, website: site.website, email: site.email, phone: site.phone.replace(/^\+91 /, "").replace(/ /g, "") || "–", whatsappHref: site.whatsappHref, arn: site.arn });

/** Returns the report as a File. */
export async function makePdf(report, site) {
  const [{ buildReport, fileName }, f] = await Promise.all([import("./pdf.js"), files()]);
  return new File([(await buildReport(report, contactOf(site), f)).output("blob")], fileName(report), { type: "application/pdf" });
}
export function saveFile(file) {
  const url = URL.createObjectURL(file), a = document.createElement("a");
  a.href = url; a.download = file.name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
