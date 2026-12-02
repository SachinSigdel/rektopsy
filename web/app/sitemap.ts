import type { MetadataRoute } from "next";
import { POSTS } from "@/lib/blog";
import { SITE_URL } from "@/lib/site";

// Report pages (one per signature) are left out on purpose: they are noindex.
export default function sitemap(): MetadataRoute.Sitemap {
  const latest = POSTS.map((p) => p.updated ?? p.published).sort().at(-1);
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/check`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/blog`, lastModified: latest, changeFrequency: "weekly", priority: 0.8 },
    ...POSTS.map((p) => ({
      url: `${SITE_URL}/blog/${p.slug}`,
      lastModified: p.updated ?? p.published,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${SITE_URL}/docs`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/widget`, changeFrequency: "monthly", priority: 0.5 },
  ];
}
