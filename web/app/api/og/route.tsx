import { ImageResponse } from "next/og";
import { API_URL, SIGNATURE_RE, type Autopsy } from "@/lib/api";
import { cardFacts } from "@/lib/share";
import { SITE_HOST } from "@/lib/site";
import { Brand, C, ogFonts } from "@/lib/og";

// Share card for a report: GET /api/og?sig=<signature> -> 1200x630 PNG.
// Without a signature (or if the API is slow) it draws the generic Rektopsy card.



async function loadAutopsy(sig: string): Promise<Autopsy | null> {
  try {
    const resp = await fetch(`${API_URL}/autopsy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ signature: sig, prose: false }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!resp.ok) return null;
    // A normal autopsy is a few tens of KB; refuse anything far larger.
    const text = await resp.text();
    return text.length > 2_000_000 ? null : (JSON.parse(text) as Autopsy);
  } catch {
    return null;
  }
}



function ReportCard({ r }: { r: Autopsy }) {
  const f = cardFacts(r);
  const ok = f.status === "SUCCEEDED";
  const sig = r.signature;
  return (
    <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", background: C.bg,
      color: C.text, fontFamily: "Plex", padding: "52px 64px 48px", position: "relative" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 5,
        background: `linear-gradient(90deg, ${ok ? C.fix : C.fail}, transparent)` }} />
      <Brand
        right={
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 18px", borderRadius: 10,
            fontSize: 20, border: `1px solid ${ok ? C.fixBorder : C.failBorder}`, background: ok ? C.fixBg : C.failBg,
            color: ok ? C.fixText : C.failText, letterSpacing: 1.5 }}>
            <div style={{ width: 10, height: 10, borderRadius: 5, background: ok ? C.fix : C.fail }} />
            {f.status}
          </div>
        }
      />
      <div style={{ display: "flex", marginTop: 46, fontFamily: "Mono", fontSize: 18, letterSpacing: 3, color: C.muted }}>
        {ok ? "WHAT HAPPENED" : "CAUSE OF DEATH"}
      </div>
      <div style={{ display: "flex", marginTop: 14, fontFamily: "Serif", fontSize: 66, lineHeight: 1.05, maxWidth: 1040 }}>
        {f.headline}
      </div>
      {f.detail && (
        <div style={{ display: "flex", marginTop: 18, fontSize: 28, color: C.text2 }}>{f.detail}</div>
      )}
      <div style={{ display: "flex", flexGrow: 1 }} />
      {f.fix && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "20px 26px", borderRadius: 18,
          background: C.fixBg, border: `1px solid ${C.fixBorder}` }}>
          <div style={{ display: "flex", fontFamily: "Mono", fontSize: 16, letterSpacing: 3, color: C.fixText }}>THE FIX</div>
          <div style={{ display: "flex", fontSize: 30, fontWeight: 500, color: C.fixBody }}>
            {f.fix.charAt(0).toUpperCase() + f.fix.slice(1)}.
          </div>
        </div>
      )}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 22, color: C.text2 }}>
          <div style={{ width: 10, height: 10, borderRadius: 5, background: f.fundsSafe ? C.fix : C.fail }} />
          {f.funds}
        </div>
        <div style={{ display: "flex", fontFamily: "Mono", fontSize: 18, color: C.faint }}>
          {SITE_HOST} · {sig.slice(0, 6)}…{sig.slice(-4)}
        </div>
      </div>
    </div>
  );
}

function GenericCard() {
  return (
    <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", background: C.bg,
      color: C.text, fontFamily: "Plex", padding: "56px 64px" }}>
      <Brand />
      <div style={{ display: "flex", flexGrow: 1 }} />
      <div style={{ display: "flex", fontFamily: "Mono", fontSize: 18, letterSpacing: 3, color: C.muted }}>
        SOLANA TRANSACTION FORENSICS
      </div>
      <div style={{ display: "flex", flexDirection: "column", marginTop: 16, fontFamily: "Serif", fontSize: 84, lineHeight: 1.02 }}>
        <span>Your transaction died.</span>
        <span style={{ color: C.fail }}>Here is the autopsy.</span>
      </div>
      <div style={{ display: "flex", marginTop: 26, fontSize: 28, color: C.muted, maxWidth: 980 }}>
        The cause, the exact fix, and whether your funds are safe, traced to the chain.
      </div>
      <div style={{ display: "flex", marginTop: 34, fontFamily: "Mono", fontSize: 20, color: C.faint }}>{SITE_HOST}</div>
    </div>
  );
}

export async function GET(request: Request) {
  const sig = (new URL(request.url).searchParams.get("sig") ?? "").trim();
  const r = SIGNATURE_RE.test(sig) ? await loadAutopsy(sig) : null;

  return new ImageResponse(r ? <ReportCard r={r} /> : <GenericCard />, {
    width: 1200,
    height: 630,
    fonts: await ogFonts(),
    headers: {
      // A real card is stable for a landed transaction; a fallback should be retried soon.
      "Cache-Control": r
        ? "public, max-age=3600, s-maxage=604800, stale-while-revalidate=86400"
        : "public, max-age=60, s-maxage=60",
    },
  });
}
