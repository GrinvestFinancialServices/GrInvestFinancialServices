import Anthropic from "@anthropic-ai/sdk";
import { cookies } from "next/headers";
import { hasPrivateNumber, manyLines } from "@/lib/enquiry";
import { aiReady, client, common, countMessage, recordUsage, runTool, simpleAnswer, spentToday, systemPrompt, toolsFor } from "@/lib/server/ai";
import { configured, open, seal, sha, token } from "@/lib/server/crypto";
import { cleanUp, first, query, tooMany } from "@/lib/server/db";
import { jsonRequest, reply, visitor } from "@/lib/server/request";
import { getOffer, getSettings } from "@/lib/server/settings";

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
async function answer({ chat, system, tools, send, signal }) {
  const messages = chat.messages.slice(-24).map((m) => ({ role: m.role, content: m.text }));
  while (messages[0].role !== "user") messages.shift();
  let said = "";
  for (let round = 0; round < 6; round++) {
    const stream = client().beta.messages.stream({
      ...common, max_tokens: 6000, output_config: { effort: "low" }, tools, messages,
      system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
    }, { signal });
    stream.on("text", (t) => { said += t; send({ text: t }); });
    const m = await stream.finalMessage();
    await recordUsage("assistant", m.usage);
    if (m.stop_reason === "refusal") { const t = `${said ? "\n\n" : ""}I cannot help with that here. Please [talk to our team](/contact).`; send({ text: t }); return said + t; }
    if (m.stop_reason !== "tool_use") { if (m.stop_reason === "max_tokens") send({ text: " …" }); return said; }
    send({ status: "working" });
    const calls = m.content.filter((b) => b.type === "tool_use");
    messages.push({ role: "assistant", content: m.content });
    messages.push({
      role: "user",
      content: await Promise.all(calls.map(async (c) => {
        const out = await runTool(c.name, c.input, chat).catch((e) => { console.error(`Chat tool ${c.name} failed.`, e.message); return { error: "This data is not available right now." }; });
        return { type: "tool_result", tool_use_id: c.id, content: JSON.stringify(out), ...(out.error && { is_error: true }) };
      })),
    });
    if (said && !said.endsWith("\n")) { said += "\n\n"; send({ text: "\n\n" }); }
  }
  return said;
}

export async function POST(request) {
  const { body, error } = await jsonRequest(request, 8_000);
  if (error) return error;
  const text = manyLines(body.message);
  if (!text || text.length > 800) return reply(422, { error: "Please write a message of up to 800 characters." });

  const settings = await getSettings();
  if (!settings.aiOn) return reply(503, { error: "The assistant is switched off. Please use the contact form." });
  try {
    const who = visitor(request.headers);
    if (await tooMany(`chat:${who}`, 12, 60_000) || await tooMany(`chat-day:${who}`, 100, DAY * 1000)) return reply(429, { error: "You are sending messages very quickly. Please wait a little and try again." });
  } catch (e) {
    console.error("Chat: database error.", e.message);
    return reply(503, { error: "The assistant is not available right now. Please use the contact form." });
  }
  if (hasPrivateNumber(text)) return reply(200, { text: "For your safety, please do not share your PAN, Aadhaar, card number, password or OTP here. I have not saved or sent that message. Please ask again without it." });

  const jar = await cookies();
  let id = jar.get("chat")?.value;
  try {
    if (!aiReady() || !configured() || (await spentToday()) >= settings.aiBudget || !(await countMessage(settings.aiMessages))) return reply(200, { text: await simpleAnswer(text) });
    await cleanUp();
    let chat = body.fresh === true ? null : await loadChat(id);
    if (!chat) { id = token(); chat = { turns: 0, enquired: false, messages: [] }; }
    if (chat.turns >= settings.aiPerChat) return reply(200, { text: "We have covered a lot in this chat. Please start a new chat, or [talk to our team](/contact) for personal help." });
    jar.set("chat", id, cookie);

    const page = /^\/[a-z0-9/-]{0,80}$/.test(body.page) ? body.page : "/";
    chat.messages.push({ role: "user", text: `${text}\n\n(Open page: ${page})` });
    chat.turns += 1;
    chat.said = chat.messages.filter((m) => m.role === "user").map((m) => m.text).join("\n");
    const [system, tools] = [await systemPrompt(settings), toolsFor(await getOffer())];

    const enc = new TextEncoder();
    const out = new ReadableStream({
      async start(ctrl) {
        const send = (o) => { try { ctrl.enqueue(enc.encode(`${JSON.stringify(o)}\n`)); } catch { /* the visitor closed the page */ } };
        try {
          const said = await answer({ chat, system, tools, send, signal: AbortSignal.any([request.signal, AbortSignal.timeout(85_000)]) });
          chat.messages.push({ role: "assistant", text: said || "…" });
          await saveChat(id, chat);
          if (!said) send({ error: "I could not finish that answer. Please try again." });
        } catch (e) {
          if (e instanceof Anthropic.RateLimitError) console.error("Chat: rate limit of the AI provider reached.");
          else if (e instanceof Anthropic.AuthenticationError) console.error("Chat: the AI key was refused.");
          else if (!request.signal.aborted) console.error("Chat: answer failed.", e instanceof Anthropic.APIError ? e.status : e.name);
          if (chat.enquired) await saveChat(id, { ...chat, messages: chat.messages.slice(0, -1) }).catch(() => {});
          send({ error: "The assistant could not answer just now. Please try again, or use the contact form." });
        }
        try { ctrl.close(); } catch { /* already closed */ }
      },
    });
    return new Response(out, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store, no-transform", "X-Accel-Buffering": "no" } });
  } catch (e) {
    console.error("Chat failed.", e.message);
    return reply(503, { error: "The assistant is not available right now. Please use the contact form." });
  }
}
