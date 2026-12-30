import "server-only";
import { cache } from "react";
import { query } from "./db";
import { withoutPlace } from "@/lib/content/place";

// Reads for the public pages: only published posts, live FAQs and approved reviews. Placeholder reviews never appear.
export const getPosts = cache(async (limit = 200) => query("SELECT id,slug,title,excerpt,category,image,featured,published,updated FROM posts WHERE status='published' ORDER BY published DESC, id DESC LIMIT ?", [limit]));
export const getPost = cache(async (slug) => (await query("SELECT * FROM posts WHERE slug = ? AND status='published'", [slug]))[0] || null);
export const getFaqs = cache(async () => (await query("SELECT q,a FROM faqs WHERE live = 1 ORDER BY pos, id")).map((f) => [withoutPlace(f.q), withoutPlace(f.a)]));
export const getReviews = cache(async () => query("SELECT id,name,role,topic,rating,text,story,featured,photo,at FROM reviews WHERE status='approved' AND source <> 'sample' ORDER BY featured DESC, id DESC LIMIT 120"));
