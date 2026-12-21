import type { MetadataRoute } from "next";
import { POSTS } from "@/lib/blog";
import { SITE_URL } from "@/lib/site";

// Report pages (one per signature) are left out on purpose: they are noindex.
// SITE_UPDATED: bump by hand when a page's content really changes (Google trusts
// lastmod only when it's accurate). Blog dates come from lib/blog.ts.
const SITE_UPDATED = "2026-12-21";

export default function sitemap(): MetadataRoute.Sitemap {
  const latest = POSTS.map((p) => p.updated ?? p.published).sort().at(-1);
  const page = (path: string, priority: number, lastModified = SITE_UPDATED) => ({
    url: `${SITE_URL}${path}`,
    lastModified,
    changeFrequency: "weekly" as const,
    priority,
  });
  return [
    { ...page("", 1), images: [`${SITE_URL}/api/og`] },
    { ...page("/check", 0.9), images: [`${SITE_URL}/api/og`] },
    page("/blog", 0.8, latest),
    ...POSTS.map((p) => ({
      url: `${SITE_URL}/blog/${p.slug}`,
      lastModified: p.updated ?? p.published,
      changeFrequency: "monthly" as const,
      priority: 0.7,
      // the post's cover image, so it can show in image search
      images: [`${SITE_URL}/api/og/blog/${p.slug}`],
    })),
    page("/docs", 0.6),
    page("/widget", 0.6),
    // plain-Markdown maps of the site for AI answer engines (llmstxt.org)
    { url: `${SITE_URL}/llms.txt`, lastModified: latest, changeFrequency: "weekly", priority: 0.4 },
    { url: `${SITE_URL}/llms-full.txt`, lastModified: latest, changeFrequency: "weekly", priority: 0.3 },
  ];
}
