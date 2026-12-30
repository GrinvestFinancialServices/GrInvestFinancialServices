import "server-only";

// Groq (groq.com, not Grok by xAI), through its OpenAI-compatible interface. The key stays on the server.
/** The second model answers when the first one is busy, over its limit or gone. Each has an own limit at Groq. */
export const groqModels = [process.env.GROQ_MODEL || "openai/gpt-oss-120b", process.env.GROQ_FALLBACK_MODEL || "openai/gpt-oss-20b"];
const ADDRESS = "https://api.groq.com/openai/v1/chat/completions";
const problem = (message, status) => Object.assign(new Error(message), { status });

/** Reads the answer as it arrives. Pieces of a tool call may come in one part or in several. */
async function read(body, onText) {
  const out = { text: "", calls: [], stop: "", usage: null }, words = new TextDecoder();
  let rest = "";
  const line = (l) => {
    if (!l.startsWith("data:")) return;
    const data = l.slice(5).trim();
    if (!data || data === "[DONE]") return;
    const part = JSON.parse(data), choice = part.choices?.[0];
    if (part.error) throw problem("the answer stopped with an error", 502);
    if (part.usage || part.x_groq?.usage) out.usage = part.usage || part.x_groq.usage;
    if (choice?.finish_reason) out.stop = choice.finish_reason;
    if (choice?.delta?.content) { out.text += choice.delta.content; onText?.(choice.delta.content); }
    for (const [i, c] of (choice?.delta?.tool_calls || []).entries()) {
      const call = (out.calls[c.index ?? i] ??= { id: "", name: "", args: "" });
      if (c.id) call.id = c.id;
      if (c.function?.name) call.name = c.function.name;
      call.args += c.function?.arguments || "";
    }
  };
  for await (const chunk of body) {
    rest += words.decode(chunk, { stream: true });
    const lines = rest.split("\n");
    rest = lines.pop();
    lines.forEach((l) => line(l.trimEnd()));
  }
  line(rest);
  if (!out.stop) throw problem("the answer was cut off", 502);
  return out;
}

async function send(model, { system, messages, tools, schema, max, signal, onText }) {
  const res = await fetch(ADDRESS, {
    method: "POST", redirect: "error", cache: "no-store", headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model, max_completion_tokens: max, temperature: 0.3, stream: true, stream_options: { include_usage: true }, messages: [{ role: "system", content: system }, ...messages],
      ...(model.startsWith("openai/gpt-oss") && { reasoning_effort: "low" }), // these models think first; short thinking saves time and tokens
      ...(tools && { tools: tools.map((t) => ({ type: "function", function: { name: t.name, description: t.description, parameters: t.input_schema } })) }),
      ...(schema && { response_format: { type: "json_schema", json_schema: { name: "answer", strict: true, schema } } }),
    }),
    signal: AbortSignal.any([AbortSignal.timeout(60_000), ...(signal ? [signal] : [])]),
  });
  if (!res.ok) throw problem(`Groq answered ${res.status}`, res.status);
  return read(res.body, onText);
}

export async function askGroq({ onText, ...ask }) {
  let r, model, started = false;
  const tell = onText && ((t) => { started = true; onText(t); });
  for (const [i, name] of groqModels.entries()) {
    try { model = name; r = await send(name, { ...ask, onText: tell }); break; } catch (e) {
      // After the first words, or with a refused key, a second model does not help.
      if (started || ask.signal?.aborted || e.status === 401 || e.status === 403 || i === groqModels.length - 1) throw e;
      console.error(`AI: ${name} did not answer (${e.status || e.name}). Trying ${groqModels[i + 1]}.`);
    }
  }
  const u = r.usage || {}, input = u.prompt_tokens || 0, cached = u.prompt_tokens_details?.cached_tokens || 0;
  const calls = r.calls.filter(Boolean).map((c, i) => { let value = null; try { value = JSON.parse(c.args || "{}"); } catch { /* the tool then reports a wrong input */ } return { id: c.id || `call_${i}`, name: c.name, input: value, args: value ? c.args || "{}" : "{}" }; });
  return {
    model, text: r.text, calls, stop: calls.length ? "tools" : r.stop === "length" ? "max_tokens" : r.stop === "content_filter" ? "refusal" : "end",
    usage: { input_tokens: Math.max(0, input - cached), cache_read_input_tokens: cached, output_tokens: u.completion_tokens || 0 },
    after: (results) => [
      { role: "assistant", content: r.text || null, tool_calls: calls.map((c) => ({ id: c.id, type: "function", function: { name: c.name, arguments: c.args } })) },
      ...results.map((x) => ({ role: "tool", tool_call_id: x.id, content: JSON.stringify(x.out) })),
    ],
  };
}
