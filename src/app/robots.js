import { site } from "@/lib/site";

export default function robots() {
  return { rules: { userAgent: "*", allow: ["/", "/api/media/"], disallow: ["/admin", "/api/"] }, sitemap: `${site.url}/sitemap.xml` };
}
