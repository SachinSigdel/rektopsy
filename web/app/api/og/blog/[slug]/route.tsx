import { ImageResponse } from "next/og";
import { POSTS, getPost } from "@/lib/blog";
import { Brand, C, ogFonts } from "@/lib/og";
import { SITE_HOST } from "@/lib/site";

// Blog cover: GET /api/og/blog/<slug> -> 1200x630 PNG, built at deploy time.
// Used as the post's share image and as its cover on the site.

export const dynamicParams = false;

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

const TONE = { fail: C.fail, fix: C.fix, text: C.text };

// The brand's heart-monitor trace, ending in a flatline.
function Trace({ color }: { color: string }) {
  return (
    <svg width="1072" height="70" viewBox="0 0 1072 70" fill="none">
      <path
        d="M0 40 H300 l14 -6 l10 6 h22 l10 22 l16 -58 l12 36 l10 -10 h40 l14 -6 l10 6 h20 l10 20 l14 -50 l12 34 l8 -4 H1072"
        stroke={color}
        strokeOpacity="0.55"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

export async function GET(_req: Request, ctx: RouteContext<"/api/og/blog/[slug]">) {
  const post = getPost((await ctx.params).slug);
  if (!post) return new Response("Not found", { status: 404 });
  const color = TONE[post.art.tone];
  const big = post.art.big;
  const size = big.length > 16 ? 74 : big.length > 10 ? 98 : 128;

  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", background: C.bg,
        color: C.text, fontFamily: "Plex", padding: "52px 64px" }}>
        <Brand
          right={
            <div style={{ display: "flex", fontFamily: "Mono", fontSize: 20, color: C.muted, border: `1px solid ${C.line}`,
              borderRadius: 10, padding: "8px 16px" }}>
              {`Blog · ${post.tag}`}
            </div>
          }
        />
        <div style={{ display: "flex", flexDirection: "column", marginTop: 44 }}>
          <div style={{ display: "flex", fontFamily: "Mono", fontSize: size, lineHeight: 1, color, letterSpacing: -2 }}>
            {big}
          </div>
          <div style={{ display: "flex", marginTop: 18, fontFamily: "Mono", fontSize: 22, color: C.muted }}>
            {post.art.caption}
          </div>
        </div>
        <div style={{ display: "flex", marginTop: 6 }}>
          <Trace color={color} />
        </div>
        <div style={{ display: "flex", flexGrow: 1 }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 40 }}>
          <div style={{ display: "flex", fontFamily: "Serif", fontSize: 44, lineHeight: 1.08, maxWidth: 860 }}>
            {post.title}
          </div>
          <div style={{ display: "flex", fontFamily: "Mono", fontSize: 18, color: C.faint }}>{SITE_HOST}</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: await ogFonts(),
      headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400" },
    },
  );
}
