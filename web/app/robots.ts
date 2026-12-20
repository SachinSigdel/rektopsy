import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// robots.txt is public by design: crawlers can only obey it if they can read it, and
// anyone can request it. So it lists nothing secret, only public routes:
// - /report?sig=… is one page per pasted signature: noindex, and each visit runs a
//   live autopsy (RPC + AI), so crawlers are kept off it.
// - /api/og (and /api/og/blog/…) stays open: X, Discord and Slack fetch share cards from it.
// - other /api/* routes are for the app, not for search.
// Built once at build time from these constants: no request input reaches it.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/api/og"],
        disallow: ["/report", "/api/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
