// A cell that starts with one of these could run as a formula in Excel.
export const cell = (v) => { const t = String(v ?? ""); return `"${(/^[=+\-@\t\r]/.test(t) ? `'${t}` : t).replace(/"/g, '""')}"`; };
/** A CSV download that Excel opens with the right signs. `rows` are lists of cells, the first one is the heading. */
export const csvFile = (name, rows) => new Response(`\ufeff${rows.map((r) => r.map(cell).join(",")).join("\r\n")}`, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${name}-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" } });
