"use client";

import { useState } from "react";
import { draftAction, ideasAction } from "@/app/admin/actions";
import { ActionForm } from "./Form";
import { box } from "./box";

export default function AiWriter({ ready }) {
  const [ideas, setIdeas] = useState([]), [topic, setTopic] = useState("");
  return (
    <div>
      {!ready && <p className="mt-4 rounded-xl bg-[#fdeec4] p-4 font-semibold text-[#6b4300]">The AI key is not set on the server yet, so this tool does not work now. The setup is in README.md.</p>}
      <div className="mt-6 grid gap-8">
        <div>
          <h3 className="font-extrabold text-navy">1. Find a topic</h3>
          <ActionForm action={ideasAction} submit="Suggest Topics" busy="Thinking…" className="mt-2" onDone={(s) => setIdeas(s.ideas)}><label><span className="font-medium">Subject (optional)</span><input name="focus" maxLength={200} placeholder="e.g. health insurance for parents" className={box} /></label></ActionForm>
          {ideas.length > 0 && <ul className="mt-4 divide-y divide-[#ececf6]">{ideas.map((i) => <li key={i.title} className="flex items-start justify-between gap-4 py-3"><span><b className="text-navy">{i.title}</b><span className="block text-[0.95rem]">For: {i.reader}. {i.why} Search phrase: {i.keyword}</span></span><button type="button" onClick={() => setTopic(i.title)} className="btn btn-line !min-h-10 !px-4">Use</button></li>)}</ul>}
        </div>
        <div>
          <h3 className="font-extrabold text-navy">2. Create a draft</h3>
          <ActionForm action={draftAction} submit="Create Draft" busy="Writing… this can take two minutes" className="mt-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="sm:col-span-2"><span className="font-medium">Topic</span><input name="topic" value={topic} onChange={(e) => setTopic(e.target.value)} maxLength={200} required className={box} /></label>
              <label><span className="font-medium">Language</span><select name="language" className={box}><option>English</option><option>Hindi</option><option>Hinglish</option></select></label>
              <label><span className="font-medium">Length</span><select name="length" defaultValue="800" className={box}><option value="500">Short (500 words)</option><option value="800">Medium (800 words)</option><option value="1200">Long (1200 words)</option></select></label>
              <label className="sm:col-span-2"><span className="font-medium">Notes (optional, no client details)</span><textarea name="notes" rows={3} maxLength={2000} className={box} /></label>
            </div>
          </ActionForm>
        </div>
      </div>
    </div>
  );
}
