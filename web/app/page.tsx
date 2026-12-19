import { EVAL } from "@/lib/eval-stats";
import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/lib/site";
import { JsonLd } from "./components/json-ld";
import { SiteHeader, SiteNav, SiteFooter } from "./components/brand";
import HomeStory from "./components/home-story";
import SignatureForm from "./signature-form";
import "./home.css";

// Home page, redesigned 2026-12-19: few words, and the explaining is done by the
// six-act story (components/home-story.tsx) and three looping tiles. Styles in home.css.

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <div className="relative isolate flex flex-1 flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebApplication",
              name: "Rektopsy",
              url: SITE_URL,
              applicationCategory: "FinanceApplication",
              operatingSystem: "Web",
              description:
                "Explains why a Solana transaction failed: the cause in plain English, the exact fix, and whether funds are safe. Includes a scam check for messages and links.",
              offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
              isAccessibleForFree: true,
            },
            {
              "@type": "Organization",
              name: "Rektopsy",
              url: SITE_URL,
              sameAs: ["https://github.com/SachinSigdel/rektopsy"],
            },
            { "@type": "WebSite", name: "Rektopsy", url: SITE_URL },
          ],
        }}
      />
      <SiteHeader>
        <SiteNav />
      </SiteHeader>

      <main className="hm flex-1 pb-6">
        <div className="hm-wrap">
          <section className="hm-hero">
            <svg className="hm-ecg" viewBox="0 0 2400 120" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 60 H700 L730 60 750 20 770 100 790 60 H1000 L1030 60 1050 10 1075 110 1095 60 H1300 L1330 60 1345 40 1360 60 H2400" />
            </svg>
            <h1>
              <span className="hm-pre">Your wallet says</span>
              <span className="hm-code">0x1771</span>
              <span className="hm-post">We say what it means.</span>
            </h1>
            <div>
              <a href="#try" className="hm-cta">Run an autopsy</a>
            </div>
            <span className="hm-sticker o hm-float s1" aria-hidden="true">127 log lines</span>
            <span className="hm-sticker d hm-float s2" style={{ animationDelay: "-1.5s" }} aria-hidden="true">read-only ✓</span>
            <span className="hm-sticker t hm-float s3" style={{ animationDelay: "-3s" }} aria-hidden="true">0 made-up numbers</span>
            <span className="hm-sticker hm-float s4" style={{ animationDelay: "-2s" }} aria-hidden="true">free · no wallet</span>
          </section>

          <HomeStory />

          <div className="hm-tiles">
            <Link href="#try" className="hm-tile">
              <div className="art" aria-hidden="true">
                <div className="hm-scanbar" />
                <div className="hm-loglines">
                  {[80, 60, 90, 50, 75, 40, 66].map((w, i) => <i key={i} className={i === 4 ? "hit" : ""} style={{ width: `${w}%` }} />)}
                </div>
                <span className="hm-chip">0x1771 → 6001</span>
              </div>
              <div className="tt"><b>Autopsy</b><span>why it failed</span></div>
            </Link>
            <Link href="/check" className="hm-tile">
              <div className="art" aria-hidden="true">
                <div className="hm-dm">
                  Congrats! <mark>You&apos;re eligible</mark> for the JUP airdrop. <mark className="d2">Connect your wallet</mark> at{" "}
                  <mark className="d3">jup1ter.ag</mark>
                </div>
                <span className="hm-verdict">● likely scam</span>
              </div>
              <div className="tt"><b>Scam check</b><span>spot the trap</span></div>
            </Link>
            <Link href="/widget" className="hm-tile">
              <div className="art" aria-hidden="true">
                <span className="hm-tcode">&lt;script src=&quot;…/widget.js&quot;&gt;</span>
                <div className="hm-site">
                  <i style={{ width: "60%" }} /><i style={{ width: "85%" }} /><i style={{ width: "40%" }} />
                  <div className="hm-wid">● Your swap didn&apos;t go through<em>fix: raise slippage</em></div>
                </div>
              </div>
              <div className="tt"><b>Embed</b><span>one script tag</span></div>
            </Link>
          </div>

          <section id="try" className="hm-try">
            <h2 className="hm-serif">Try <em>yours.</em></h2>
            <div className="form"><SignatureForm /></div>
            <span className="hm-sticker o" aria-hidden="true">2.9 s median</span>
            <div id="pricing" className="hm-promise">
              <span>Free</span><span>Read-only</span><span>No wallet</span><span>Open source</span>
            </div>
          </section>

          <section className="hm-big" aria-label={`Tested on ${EVAL.cases} real mainnet transactions`}>
            <div className="hm-cell o">
              <b>{EVAL.correctCausePct}%</b>
              <span>right cause</span>
              <small>{EVAL.cases} real mainnet failures</small>
            </div>
            <div className="hm-cell t">
              <b>{EVAL.madeUpNumbers}</b>
              <span>made-up numbers</span>
              <small>an AI reading raw logs: {EVAL.baselineMadeUpNumbers}</small>
              <span className="hm-sticker d" aria-hidden="true">receipts ✓</span>
            </div>
          </section>

          <div className="hm-word" aria-hidden="true">Rekt<span>opsy</span></div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
