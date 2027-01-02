import { cookies } from "next/headers";
import { chatLanguage, chatReplies } from "@/lib/chat-text";
import { hasPrivateNumber, manyLines } from "@/lib/enquiry";
import { replyLanguage, aiReady, countMessage, pagesIn, runTool, simpleAnswer, spentToday, systemPrompt, think, toolsFor } from "@/lib/server/ai";
import { configured, open, seal, sha, token } from "@/lib/server/crypto";
import { cleanUp, first, query, tooMany } from "@/lib/server/db";
import { jsonRequest, reply, visitor } from "@/lib/server/request";
import { getOffer, getSettings, getSite } from "@/lib/server/settings";

export const maxDuration = 90;
const DAY = 86_400;
const cookie = { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/api/chat", maxAge: DAY };

async function loadChat(id) {
  const row = id && (await first("SELECT * FROM chats WHERE id = ? AND seen > ?", [sha(id), Date.now() - DAY * 1000]));
  if (!row) return null;
  try { return { turns: row.turns, enquired: Boolean(row.enquired), messages: JSON.parse(open(row.data, "chat")) }; } catch { return null; }
}
const saveChat = (id, c) => query(
  `INSERT INTO chats (id,created,seen,turns,enquired,data) VALUES (?1,?2,?2,?3,?4,?5) ON CONFLICT(id) DO UPDATE SET seen=?2, turns=?3, enquired=?4, data=?5`,
  [sha(id), Date.now(), c.turns, c.enquired ? 1 : 0, seal(JSON.stringify(c.messages.slice(-24)), "chat")]);

/** Asks the model, runs the tools it needs, and sends the text to the visitor as it arrives. */
async function answer({ chat, system, tools, send, signal, say }) {
  // Groq counts every token of the minute, also the reserved ones, so it gets a shorter history and shorter answers.
  const messages = chat.messages.slice(-7).map((m, i, all) => ({ role: m.role, content: i < all.length - 1 ? m.text.slice(0, 700) : m.text }));
  while (messages[0].role !== "user") messages.shift();
  let said = "";
  for (let round = 0; round < 6; round++) {
    const r = await think({ kind: "assistant", max: 1200, system, messages, tools, signal, onText: (t) => { said += t; send({ text: t }); } });
    if (r.stop === "refusal") { const t = `${said ? "\n\n" : ""}${say.refused}`; send({ text: t }); return said + t; }
    if (r.stop !== "tools") { if (r.stop === "max_tokens") send({ text: " …" }); return said; }
    send({ status: "working" });
    messages.push(...r.after(await Promise.all(r.calls.map(async (c) => ({
      id: c.id, out: await runTool(c.name, c.input, chat).catch((e) => { console.error(`Chat tool ${c.name} failed.`, e.message); return { error: "This data is not available right now." }; }),
    })))));
    if (said && !said.endsWith("\n")) { said += "\n\n"; send({ text: "\n\n" }); }
  }
  return said;
}

export async function POST(request) {
  const { body, error } = await jsonRequest(request, 8_000);
  if (error) return error;
  const text = manyLines(body.message), lang = chatLanguage(body.lang), say = chatReplies[lang];
  if (!text || text.length > 800) return reply(422, { error: say.length });

  const settings = await getSettings();
  if (!settings.aiOn) return reply(503, { error: say.off });
  try {
    const who = visitor(request.headers);
    if (await tooMany(`chat:${who}`, 12, 60_000) || await tooMany(`chat-day:${who}`, 100, DAY * 1000)) return reply(429, { error: say.fast });
  } catch (e) {
    console.error("Chat: database error.", e.message);
    return reply(503, { error: say.down });
  }
  if (hasPrivateNumber(text)) return reply(200, { text: say.private });

  const jar = await cookies();
  let id = jar.get("chat")?.value;
  try {
    if (!aiReady() || !configured() || (await spentToday()) >= settings.aiBudget || !(await countMessage(settings.aiMessages))) return reply(200, { text: await simpleAnswer(text, lang) });
    await cleanUp();
    let chat = body.fresh === true ? null : await loadChat(id);
    if (!chat) { id = token(); chat = { turns: 0, enquired: false, messages: [] }; }
    if (chat.turns >= settings.aiPerChat) return reply(200, { text: say.long });
    jar.set("chat", id, cookie);

    const page = /^\/[a-z0-9/-]{0,80}$/.test(body.page) ? body.page : "/";
    chat.messages.push({ role: "user", text: `${text}\n\n(Open page: ${page}. Chat language: ${lang === "hi" ? "Hindi" : "English"}. Write the reply in ${replyLanguage(text, lang)}.)` });
    chat.turns += 1;
    chat.said = chat.messages.filter((m) => m.role === "user").map((m) => m.text).join("\n");
    const [prompt, tools] = [await systemPrompt(await getSite(), chat.messages.filter((m) => m.role === "user").slice(-2).map((m) => m.text.split("\n\n(Open page:")[0]).join(" ")), toolsFor(await getOffer())];

    const system = `${prompt}\n\n# This reply\nWrite the whole reply in ${replyLanguage(text, lang)}, also after a tool result.`;

    const enc = new TextEncoder();
    const out = new ReadableStream({
      async start(ctrl) {
        let sent = false;
        const send = (o) => { sent ||= Boolean(o.text); try { ctrl.enqueue(enc.encode(`${JSON.stringify(o)}\n`)); } catch { /* the visitor closed the page */ } };
        try {
          const said = await answer({ chat, system, tools, send, say, signal: AbortSignal.any([request.signal, AbortSignal.timeout(85_000)]) });
          chat.messages.push({ role: "assistant", text: said || "…" });
          await saveChat(id, chat);
          send(said ? { pages: pagesIn(said) } : { error: say.unfinished });
        } catch (e) {
          if (e.status === 429) console.error("Chat: rate limit of the AI provider reached.");
          else if (e.status === 401) console.error("Chat: the AI key was refused.");
          else if (!request.signal.aborted) console.error("Chat: answer failed.", e.status || e.name);
          // At the limit of the AI plan the visitor still gets the simple answer from the FAQs.
          const simple = sent || chat.enquired || request.signal.aborted ? "" : await simpleAnswer(text, lang).catch(() => "");
          if (simple) chat.messages.push({ role: "assistant", text: simple });
          if (simple || chat.enquired) await saveChat(id, simple ? chat : { ...chat, messages: chat.messages.slice(0, -1) }).catch(() => {});
          send(simple ? { text: simple } : { error: say.failed });
        }
        try { ctrl.close(); } catch { /* already closed */ }
      },
    });
    return new Response(out, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store, no-transform", "X-Accel-Buffering": "no" } });
  } catch (e) {
    console.error("Chat failed.", e.message);
    return reply(503, { error: say.down });
  }
}
