"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { CircleCheck, EyeOff, FileText, ImageUp, LoaderCircle, Save, Search, Send, Tag, Trash2, TriangleAlert } from "lucide-react";
import { savePostAction, uploadPictureAction } from "@/app/admin/actions";
import RichText from "./RichText";
import { box } from "./box";
import { postLimits, slugify } from "@/lib/post";

const Count = ({ n, max }) => <span className={`ml-2 text-[0.88rem] font-medium ${n > max ? "text-[#b02a20]" : ""}`}>{n}/{max}</span>;
const Panel = ({ icon: Icon, title, children }) => <section className="rounded-2xl border border-[#e4e3f0] bg-white p-5 shadow-card"><h2 className="mb-4 flex items-center gap-2.5 text-[1.1rem] font-extrabold text-navy"><span className="tile grid size-9 place-items-center rounded-lg"><Icon className="size-[1.1rem]" /></span>{title}</h2>{children}</section>;
const upload = (file) => { const f = new FormData(); f.set("image", file); return uploadPictureAction(f); };

/** @param post the saved article, with `body` as HTML that the server has cleaned */
export default function PostEditor({ post, categories = [] }) {
  const [v, setV] = useState({ title: "", slug: "", excerpt: "", category: "", seo_title: "", seo_desc: "", body: "", ...post }), [words, setWords] = useState(null);
  const [state, send, pending] = useActionState(savePostAction, null), [which, setWhich] = useState(""), [cover, setCover] = useState(null), [gone, setGone] = useState(false), dirty = useRef(false), file = useRef(null);
  const live = post?.status === "published", change = (k, x) => { dirty.current = true; setV((o) => ({ ...o, [k]: x })); };
  const field = (k) => ({ name: k, value: v[k], onChange: (e) => change(k, e.target.value), className: box });

  useEffect(() => { if (state?.ok) { dirty.current = false; setCover(null); setGone(false); if (file.current) file.current.value = ""; } }, [state]);
  useEffect(() => {
    const ask = (e) => { if (dirty.current) e.preventDefault(); }; // the browser asks before unsaved text is lost
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, []);
  useEffect(() => () => { if (cover) URL.revokeObjectURL(cover); }, [cover]);

  const submit = (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget, e.nativeEvent.submitter);
    setWhich(f.get("status")); dirty.current = false;
    startTransition(() => send(f));
  };
  const picture = cover || (!gone && v.image) || "", button = (status, Icon, text, look) => <button type="submit" name="status" value={status} disabled={pending} className={`btn w-full !min-h-12 disabled:opacity-60 ${look}`}>{pending && which === status ? <><LoaderCircle className="size-4 animate-spin" /> Saving…</> : <><Icon className="size-4" /> {text}</>}</button>;

  return (
    <form onSubmit={submit} className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
      {post && <input type="hidden" name="id" value={post.id} />}
      <input type="hidden" name="body" value={v.body} />
      <div className="min-w-0 space-y-6">
        <section className="rounded-2xl border border-[#e4e3f0] bg-white p-5 shadow-card md:p-7">
          <label><b className="text-navy">Title</b><Count n={v.title.length} max={postLimits.title} /><input {...field("title")} onBlur={() => !v.slug && change("slug", slugify(v.title))} required placeholder="How a SIP works" className={`${box} !text-[1.3rem] !font-extrabold`} /></label>
          <label className="mt-5 block"><b className="text-navy">Short summary</b><Count n={v.excerpt.length} max={postLimits.excerpt} /><textarea {...field("excerpt")} rows={2} placeholder="One or two sentences. They appear on the blog page." /></label>
        </section>
        <section className="rounded-2xl border border-[#e4e3f0] bg-white p-5 shadow-card md:p-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><b className="text-navy">Article</b>{words !== null && <span className="text-[0.94rem] font-medium">{words} words, about {Math.max(1, Math.round(words / 200))} min to read</span>}</div>
          <RichText value={post?.body || ""} upload={upload} onChange={(html, text) => { change("body", html); setWords(text ? text.split(/\s+/).length : 0); }} />
        </section>
        <Panel icon={Search} title="Google (SEO)">
          <div className="grid gap-5 lg:grid-cols-2">
            <label><b className="text-navy">SEO title</b><Count n={v.seo_title.length} max={postLimits.seo_title} /><input {...field("seo_title")} placeholder="Same as the title when empty" /></label>
            <label><b className="text-navy">Web address</b><input {...field("slug")} placeholder="sip-for-beginners" /></label>
            <label className="lg:col-span-2"><b className="text-navy">SEO description</b><Count n={v.seo_desc.length} max={postLimits.seo_desc} /><textarea {...field("seo_desc")} rows={2} placeholder="Same as the summary when empty" /></label>
          </div>
          <div className="mt-5 rounded-xl bg-[#f7f6fc] p-4"><p className="text-[0.88rem] font-semibold">How it can look on Google</p><p className="mt-2 text-[0.92rem] break-all">/blog/{slugify(v.slug || v.title) || "…"}</p><p className="mt-0.5 line-clamp-1 text-[1.15rem] font-semibold text-[#1a0dab]">{v.seo_title || v.title || "Title"}</p><p className="mt-0.5 line-clamp-2 text-[0.95rem]">{v.seo_desc || v.excerpt || "Description"}</p></div>
        </Panel>
      </div>

      <div className="space-y-6 xl:sticky xl:top-6">
        <Panel icon={Send} title="Publish">
          <label className="flex items-start gap-3"><input type="checkbox" name="reviewed" defaultChecked={Boolean(post?.reviewed_by)} onChange={() => { dirty.current = true; }} className="mt-1 size-5 shrink-0 accent-gold" /><span><b className="text-navy">I have reviewed this article</b><span className="block text-[0.92rem]">The facts are correct, and it promises no returns.{post?.reviewed_by && ` Reviewed by ${post.reviewed_by}.`}</span></span></label>
          <div className="mt-5 space-y-2.5">{live ? <>{button("published", Save, "Save Changes", "btn-gold")}{button("draft", EyeOff, "Take Off the Website", "btn-line")}</> : <>{button("published", Send, "Publish", "btn-gold")}{button("draft", Save, "Save Draft", "btn-line")}</>}</div>
          <p role="status" className={`font-semibold ${state?.ok ? "text-[#0a6b30]" : "text-[#b02a20]"}`}>{state?.message && !pending && <span className="mt-3 flex items-start gap-2">{state.ok ? <CircleCheck className="mt-0.5 size-5 shrink-0" /> : <TriangleAlert className="mt-0.5 size-5 shrink-0" />}{state.message}</span>}</p>
        </Panel>
        <Panel icon={ImageUp} title="Main picture">
          <label className="group relative block cursor-pointer overflow-hidden rounded-xl border-2 border-dashed border-[#cfcee4] bg-[#f7f6fc] focus-within:border-gold hover:border-gold">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {picture ? <img src={picture} alt="Main picture" className="aspect-[2/1] w-full object-cover" /> : <span className="grid aspect-[2/1] place-content-center justify-items-center text-center font-semibold"><ImageUp className="mb-2 size-8 text-gold" />Choose a picture</span>}
            <span className="block bg-white px-3 py-2.5 text-center font-bold text-navy group-hover:text-gold">{picture ? "Replace picture" : "JPG, PNG or WebP, up to 4 MB"}</span>
            <input ref={file} type="file" name="image" aria-label="Main picture" accept="image/jpeg,image/png,image/webp" className="absolute inset-0 cursor-pointer opacity-0" onChange={(e) => { const f = e.target.files[0]; dirty.current = true; setCover(f ? URL.createObjectURL(f) : null); }} />
          </label>
          {v.image && !cover && <button type="button" onClick={() => { dirty.current = true; setGone(!gone); }} className="mt-3 flex min-h-10 cursor-pointer items-center gap-2 font-bold text-[#b02a20]"><Trash2 className="size-4" />{gone ? "Keep the picture" : "Remove the picture"}</button>}
          {gone && <input type="hidden" name="removeImage" value="on" />}
        </Panel>
        <Panel icon={Tag} title="Category">
          <input {...field("category")} aria-label="Category" list="post-categories" maxLength={postLimits.category} placeholder="Investing" /><datalist id="post-categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
          <label className="mt-4 flex items-start gap-3"><input type="checkbox" name="featured" defaultChecked={Boolean(post?.featured)} onChange={() => { dirty.current = true; }} className="mt-1 size-5 shrink-0 accent-gold" /><span><b className="text-navy">Featured article</b><span className="block text-[0.92rem]">The newest featured article is at the top of the blog.</span></span></label>
        </Panel>
        {!post && <p className="flex items-start gap-2 px-1 text-[0.95rem] font-medium"><FileText className="mt-1 size-4 shrink-0 text-gold" />A draft is not on the website. You can continue later.</p>}
      </div>
    </form>
  );
}
