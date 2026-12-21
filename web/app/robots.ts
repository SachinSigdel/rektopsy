import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// robots.txt is public by design: crawlers can only obey it if they can read it, and
// anyone can request it. So it lists nothing secret, only public routes:
// - /report?sig=… is one page per pasted signature: noindex, and each visit runs a
//   live autopsy (RPC + AI), so crawlers are kept off it.
// - /api/og (and /api/og/blog/…) stays open: X, Discord and Slack fetch share cards from it.
// - other /api/* routes are for the app, not for search.
// Search engines and AI search/answer crawlers are named so it's explicit they're welcome
// (same rules as everyone else); /llms.txt is their map of the site.
// Built once at build time from these constants: no request input reaches it.
const RULES = { allow: ["/", "/api/og"], disallow: ["/report", "/api/"] };

const CRAWLERS = [
  "Googlebot", "Bingbot", "DuckDuckBot", "Applebot",
  "GPTBot", "OAI-SearchBot", "ChatGPT-User",
  "ClaudeBot", "Claude-SearchBot", "Claude-User",
  "PerplexityBot", "Perplexity-User",
  "Google-Extended", "Applebot-Extended",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: CRAWLERS, ...RULES },
      { userAgent: "*", ...RULES },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
