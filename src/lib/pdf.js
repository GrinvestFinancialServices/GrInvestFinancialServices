// The GRINVEST report as a real A4 PDF: text, tables and charts are drawn, nothing is a picture of the website.
// It is made in the visitor's browser, so the figures and the name of a visitor never reach our server.
import { seriesColors } from "./colors.js";
import { niceTicks } from "./ticks.js";
import { shortMoney } from "./format.js";

const NAVY = "#0d1440", GOLD = "#9c6206", GOLD2 = "#e2a83c", INK = "#33375c", SOFT = "#f5f3fc", LINE = "#dcd9ef";
const W = 210, H = 297, M = 15, WIDE = W - 2 * M, TOP = 31, END = H - 27;
export const CLOSING = "For Financial Planning & Investment Assistance, Connect with GRINVEST.";
export const RISK = "This report is for general information and education only. It is not investment, tax or legal advice, and not an offer to buy or sell any product. Estimates depend on the assumptions shown and are not a promise of returns. Mutual fund investments are subject to market risks. Please read all scheme-related documents carefully. Past performance does not guarantee future returns. Insurance is subject to the terms, conditions and exclusions of the policy.";

const HINDI = /[\u0900-\u097f]/;
/** The font holds Latin letters and the signs we use. Everything else would print as an empty box. */
export const printable = (v) => String(v ?? "").normalize("NFC").replace(/\u00a0|\u202f|\u2009/g, " ").replace(/[^\n\x20-\x7e\u00a1-\u017f\u2010-\u2015\u2018-\u201e\u2022\u2026\u20b9\u2212\u2190-\u2193\u0900-\u097f]/g, "").replace(/[ \t]+/g, " ").trim();

/**
 * report = { title, subtitle, legal (instead of the general risk text), person: [[label, value]], main: [label, value], facts: [[label, value]], sections, assumptions, notes, file }
 * section = { title, tag, text, list, table: { head, rows, left }, chart: { title, x, series, xLabel, zero, plainAxis } }
 * contact = { name, website, email, phone, whatsappHref, arn }, files = { regular, bold, logo } (base64)
 */
export async function buildReport(report, contact, files, now = new Date()) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true, putOnlyUsedFonts: true });
  doc.addFileToVFS("r.ttf", files.regular); doc.addFont("r.ttf", "Report", "normal");
  doc.addFileToVFS("b.ttf", files.bold); doc.addFont("b.ttf", "Report", "bold");
  doc.setProperties({ title: printable(report.title), author: contact.name, creator: contact.name, subject: printable(report.subtitle) });
  let y = TOP;
  const font = (size, bold, color = INK) => { doc.setFont("Report", bold ? "bold" : "normal"); doc.setFontSize(size); doc.setTextColor(color); };
  const room = (h) => { if (y + h > END) { doc.addPage(); y = TOP; } };
  const lead = (size) => size * 0.3528 * 1.42;

  /** Writes wrapped text and moves on. Hindi needs letter shaping, which only the browser can do, so those lines are drawn there. */
  function write(text, { size = 10, bold, color = INK, x = M, width = WIDE, after = 2.5 } = {}) {
    for (const part of printable(text).split("\n")) {
      if (!part.trim()) { y += lead(size) * 0.5; continue; }
      if (HINDI.test(part) && typeof document !== "undefined") { hindi(part, { size, bold, color, x, width }); continue; }
      font(size, bold, color);
      for (const row of doc.splitTextToSize(part.replace(/[\u0900-\u097f]+/g, "").trim(), width)) { room(lead(size)); font(size, bold, color); doc.text(row, x, y + size * 0.3528); y += lead(size); }
    }
    y += after;
  }
  function hindi(text, { size, bold, color, x, width }) {
    const k = 12, px = size * 0.3528 * k, c = document.createElement("canvas"), g = c.getContext("2d"), face = `${bold ? 700 : 500} ${px}px "Noto Sans Devanagari","Nirmala UI","Kohinoor Devanagari",sans-serif`;
    g.font = face;
    const rows = [""];
    for (const word of text.split(" ")) { const next = rows.at(-1) ? `${rows.at(-1)} ${word}` : word; if (g.measureText(next).width > width * k && rows.at(-1)) rows.push(word); else rows[rows.length - 1] = next; }
    for (const row of rows) {
      const h = lead(size) * 1.1;
      room(h);
      c.width = Math.ceil(width * k); c.height = Math.ceil(h * k);
      g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
      g.font = face; g.fillStyle = color; g.textBaseline = "middle"; g.fillText(row, 0, c.height / 2);
      doc.addImage(c.toDataURL("image/png"), "PNG", x, y, width, h, undefined, "FAST"); y += h;
    }
  }
  function heading(text, tag, need = 24) {
    room(need);
    y += 3;
    doc.setFillColor(GOLD2); doc.rect(M, y + 0.4, 1.6, 6, "F");
    const drawn = HINDI.test(text) && typeof document !== "undefined", start = y;
    if (drawn) hindi(printable(text), { size: 13, bold: true, color: NAVY, x: M + 4.5, width: WIDE - 45 });
    else { font(13, true, NAVY); doc.text(printable(text), M + 4.5, y + 5); }
    const end = y;
    y = start;
    if (tag) { font(7.6, true, GOLD); const w = doc.getTextWidth(tag) + 5; doc.setFillColor("#fdf0cf"); doc.roundedRect(W - M - w, y + 0.6, w, 5.6, 2.8, 2.8, "F"); doc.text(tag, W - M - w / 2, y + 4.4, { align: "center" }); }
    y = Math.max(end + 2, start + 10);
  }
  function bullets(list) {
    for (const item of list) {
      font(10);
      room(lead(10));
      doc.setFillColor(GOLD2); doc.circle(M + 1.4, y + 2.3, 0.75, "F");
      write(item, { x: M + 5, width: WIDE - 5, after: 1.2 });
    }
    y += 1.5;
  }
  function table({ head, rows, left = 1 }) {
    // Many years or dates: every page repeats the heading, and a row is never cut in two.
    room(head ? 26 : 14);
    autoTable(doc, {
      startY: y, head: head && [head.map(printable)], body: rows.map((r) => r.map((c) => printable(c) || "–")), theme: "grid", rowPageBreak: "avoid", showHead: "everyPage",
      margin: { left: M, right: M, top: TOP, bottom: H - END }, tableLineColor: LINE,
      styles: { font: "Report", fontSize: 9, textColor: INK, lineColor: LINE, lineWidth: 0.15, cellPadding: 1.9, overflow: "linebreak", valign: "middle" },
      headStyles: { fillColor: NAVY, textColor: "#ffffff", fontStyle: "bold" }, alternateRowStyles: { fillColor: SOFT },
      didParseCell: ({ cell, column, section }) => { if (column.index >= left) cell.styles.halign = "right"; else if (section === "body") { cell.styles.fontStyle = "bold"; cell.styles.textColor = NAVY; } },
    });
    y = doc.lastAutoTable.finalY + 5;
  }
  function chart({ title, x, series, xLabel, zero = true, plainAxis }) {
    const axis = plainAxis ? (v) => `₹${+v.toFixed(2)}` : shortMoney; // a flag, because a server page cannot send a function to the browser
    const all = series.flatMap((s) => s.data).filter(Number.isFinite);
    if (x.length < 2 || !all.length) return;
    const ht = 62, legend = series.length > 1 ? 6 : 0;
    room(ht + legend + 22);
    if (title) { font(10, true, NAVY); doc.text(doc.splitTextToSize(printable(title), WIDE)[0], M, y + 3.5); y += 7; }
    if (legend) {
      let lx = M;
      font(8.5);
      const most = Math.min(...[WIDE / series.length - 10]);
      series.forEach((s, i) => { const name = doc.splitTextToSize(printable(s.name), most)[0]; doc.setFillColor(seriesColors[i]); doc.rect(lx, y + 1, 5, 1, "F"); doc.text(name, lx + 6.5, y + 2.6); lx += doc.getTextWidth(name) + 13; });
      y += legend;
    }
    const ticks = niceTicks(zero ? Math.min(0, ...all) : Math.min(...all), Math.max(...all)), lo = ticks[0], hi = ticks.at(-1), n = x.length;
    font(8);
    const L = M + Math.max(...ticks.map((t) => doc.getTextWidth(axis(t)))) + 3, R = W - M, px = (i) => L + (i / (n - 1)) * (R - L), py = (v) => y + ht - ((v - lo) / (hi - lo)) * (ht - 3);
    for (const t of ticks) { doc.setDrawColor(t === 0 ? "#b9bad0" : "#ececf4"); doc.setLineWidth(0.2); doc.line(L, py(t), R, py(t)); doc.text(axis(t), L - 2, py(t) + 1, { align: "right" }); }
    series.forEach((s, k) => {
      doc.setDrawColor(seriesColors[k]); doc.setLineWidth(0.6); doc.setLineCap("round");
      for (let i = 1; i < n; i++) if (Number.isFinite(s.data[i]) && Number.isFinite(s.data[i - 1])) doc.line(px(i - 1), py(s.data[i - 1]), px(i), py(s.data[i]));
    });
    doc.setLineCap("butt");
    const widest = Math.max(...x.map((v) => doc.getTextWidth(String(v)))) * 1.5 + 3, step = Math.max(1, Math.ceil((n - 1) / Math.max(1, Math.floor((R - L) / widest))));
    for (let i = 0; i < n; i += step) { if (i && i !== n - 1 && px(n - 1) - px(i) < widest) break; doc.text(String(x[i]), px(i), y + ht + 4.5, { align: i === 0 ? "left" : i === n - 1 ? "right" : "center" }); }
    if ((n - 1) % step) doc.text(String(x[n - 1]), R, y + ht + 4.5, { align: "right" });
    if (xLabel) doc.text(printable(xLabel), (L + R) / 2, y + ht + 9, { align: "center" });
    y += ht + (xLabel ? 14 : 10);
  }

  // Title block
  const date = now.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
  font(19, true, "#ffffff");
  const titles = doc.splitTextToSize(printable(report.title), WIDE - 14).slice(0, 3);
  font(10);
  const subs = report.subtitle ? doc.splitTextToSize(printable(report.subtitle), WIDE - 14).slice(0, 3) : [], block = 13 + titles.length * 8.2 + subs.length * 5;
  doc.setFillColor(NAVY); doc.roundedRect(M, y, WIDE, block, 3, 3, "F"); doc.setFillColor(GOLD2); doc.rect(M + 7, y + 6, 14, 0.9, "F");
  font(19, true, "#ffffff"); titles.forEach((t, i) => doc.text(t, M + 7, y + 14.5 + i * 8.2));
  font(10, false, "#fbe3a8"); subs.forEach((t, i) => doc.text(t, M + 7, y + 13 + titles.length * 8.2 - 1 + i * 5));
  y += block + 5;
  const person = (report.person || []).filter(([, v]) => printable(v));
  write([...person.map(([l, v]) => `${l}: ${v}`), `Report date: ${date}`].join("   |   "), { size: 9.5, bold: true, color: NAVY, after: 3 });

  if (report.main) {
    const h = 22;
    room(h);
    doc.setFillColor("#fdf0cf"); doc.setDrawColor(GOLD2); doc.setLineWidth(0.4); doc.roundedRect(M, y, WIDE, h, 3, 3, "FD");
    font(10, false, NAVY); doc.text(printable(report.main[0]), M + 7, y + 8);
    font(18, true, GOLD); doc.text(printable(report.main[1]), M + 7, y + 17); y += h + 5;
  }
  if (report.facts?.length) table({ rows: report.facts });
  for (const s of report.sections || []) {
    heading(s.title, s.tag, s.chart ? 100 : s.table?.head ? 42 : 28);
    if (s.text) write(s.text);
    if (s.list?.length) bullets(s.list);
    if (s.chart) chart(s.chart);
    if (s.table?.rows.length) table(s.table);
  }
  if (report.assumptions?.length) { heading("Assumptions used"); bullets(report.assumptions); }
  heading("Important information", null, 36);
  if (report.notes?.length) bullets(report.notes);
  write(report.legal || RISK, { size: 9 });

  // Closing panel with working links
  room(38); y += 2;
  doc.setFillColor(NAVY); doc.roundedRect(M, y, WIDE, 34, 3, 3, "F");
  font(12.5, true, "#fbe3a8"); doc.text(CLOSING, W / 2, y + 10, { align: "center" });
  font(10, true, "#ffffff"); doc.text(contact.name, W / 2, y + 17.5, { align: "center" });
  const links = [[`Mobile: ${contact.phone}`, contact.whatsappHref], [contact.email, `mailto:${contact.email}`], [contact.website, `https://${contact.website}`]];
  links.forEach(([t, url], i) => { const cx = M + (WIDE / 3) * (i + 0.5); font(9.5, false, "#ffffff"); const w = doc.getTextWidth(t); doc.text(t, cx, y + 26, { align: "center" }); if (url) doc.link(cx - w / 2, y + 22, w, 6, { url }); });

  // Logo and contact details on every page
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    doc.addImage(files.logo, "PNG", M, 8, 58, 12.86, "logo", "FAST");
    font(8.5, true, NAVY); doc.text(contact.website, W - M, 13, { align: "right" });
    if (contact.arn) { font(8); doc.text(`AMFI Registered Mutual Fund Distributor, ${contact.arn}`, W - M, 17.5, { align: "right" }); }
    doc.setDrawColor(GOLD2); doc.setLineWidth(0.7); doc.line(M, 24, W - M, 24);
    doc.setLineWidth(0.3); doc.line(M, H - 20, W - M, H - 20);
    font(8.5, true, NAVY); doc.text(contact.name, M, H - 14.5);
    font(8); doc.text(`Website: ${contact.website}   |   Email: ${contact.email}   |   Mobile: ${contact.phone}`, M, H - 10);
    doc.text(`Page ${p} of ${pages}`, W - M, H - 10, { align: "right" });
  }
  return doc;
}
export const fileName = (report) => `GRINVEST-${printable(report.file || report.title).replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "Report"}.pdf`;
