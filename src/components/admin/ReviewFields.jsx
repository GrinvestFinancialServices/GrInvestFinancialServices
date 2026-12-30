import { box } from "./box";
import { reviewLimits } from "@/lib/review";

export default function ReviewFields({ r, topics }) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {r && <input type="hidden" name="id" value={r.id} />}
      <label><b className="text-navy">Name</b><input name="name" defaultValue={r?.name} maxLength={reviewLimits.name} required className={box} /></label>
      <label><b className="text-navy">Service</b><select name="topic" defaultValue={r?.topic || ""} className={box}><option value="">Not given</option>{(r?.topic && !topics.includes(r.topic) ? [...topics, r.topic] : topics).map((t) => <option key={t}>{t}</option>)}</select></label>
      <label><b className="text-navy">Stars</b><select name="rating" defaultValue={r?.rating || 5} className={box}>{[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}</select></label>
      <label className="sm:col-span-3"><b className="text-navy">Work or designation (optional)</b><input name="role" defaultValue={r?.role} maxLength={reviewLimits.role} className={box} /></label>
      <label className="sm:col-span-3"><b className="text-navy">Testimonial</b><textarea name="text" rows={4} defaultValue={r?.text} maxLength={reviewLimits.text} required className={box} /></label>
      <label className="sm:col-span-3"><b className="text-navy">Success story (optional)</b><textarea name="story" rows={5} defaultValue={r?.story} maxLength={reviewLimits.story} className={box} /><span className="mt-1 block text-[0.92rem]">A longer text about the goal and the experience of this client. Do not promise or show returns.</span></label>
      <label className="sm:col-span-2"><b className="text-navy">{r?.photo ? "Replace photo" : "Photo (optional)"}</b><input type="file" name="photo" accept="image/jpeg,image/png,image/webp" className={box} /></label>
      {r?.photo && <label className="flex items-center gap-3 self-end pb-3"><input type="checkbox" name="removePhoto" className="size-5 accent-gold" /> Remove the photo</label>}
      <label className="flex items-start gap-3 sm:col-span-3"><input type="checkbox" name="featured" defaultChecked={r?.featured === 1} className="mt-1 size-5 accent-gold" /><span><b className="text-navy">Featured</b><span className="block text-[0.92rem]">When at least one is featured, the home page shows only the featured ones.</span></span></label>
    </div>
  );
}
