import { EVAL } from "@/lib/eval-stats";
import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/lib/site";
import { JsonLd } from "./components/json-ld";
import { SiteHeader, SiteNav, SiteFooter } from "./components/brand";
import HeroStory from "./components/hero-story";
import SignatureForm from "./signature-form";
import "./home.css";

// Home page, redesigned 2026-12-19: few words, and the explaining is done by the
// story played on top of the hero (components/hero-story.tsx) and three looping tiles. Styles in home.css.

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
          <div className="hm-pin">
          <section className="hm-hero">
            <h1>
              <span className="hm-pre">Your wallet says</span>
              <span className="hm-code">0x1771</span>
              <span className="hm-post">We say what it means.</span>
            </h1>
            <p className="hm-lede">
              Understand why your Solana transaction failed, what happened to your funds, and how to fix it.
            </p>
            <div id="analyze" className="hm-analyze">
              <SignatureForm compact />
            </div>
            <HeroStory />
          </section>
          </div>


          <div className="hm-tiles">
            <Link href="#analyze" className="hm-tile">
              <div className="art" aria-hidden="true">
                <div className="hm-scanbar" />
                <div className="hm-loglines">
                  {[80, 60, 90, 50, 75, 40, 66].map((w, i) => <i key={i} className={i === 4 ? "hit" : ""} style={{ width: `${w}%` }} />)}
                </div>
                <span className="hm-chip">0x1771 → slippage</span>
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

          <section className="hm-how" aria-labelledby="how-h">
            <h2 id="how-h" className="hm-h2">How it <em>works.</em></h2>
            <ol>
              <li><b>Fetch</b><span>We read the transaction from Solana&apos;s public record.</span></li>
              <li><b>Examine</b><span>We go through its instructions and program logs, step by step.</span></li>
              <li><b>Decode</b><span>We match the error code to the program&apos;s own published error list.</span></li>
              <li><b>Explain</b><span>An AI turns those facts into plain sentences. A check rejects any number it wasn&apos;t given.</span></li>
              <li><b>Fix</b><span>Fix values come from fixed rules in code, and we say when a fix is untested.</span></li>
            </ol>
          </section>

          <section id="pricing" className="hm-trust" aria-labelledby="trust-h">
            <h2 id="trust-h" className="hm-h2">Can you <em>trust it?</em></h2>
            <div className="hm-trust-grid">
              <div><b>Read-only</b><span>We only read public chain data. No wallet connection, no signing, no keys.</span></div>
              <div><b>No account</b><span>Nothing to sign up for. Transactions are public data; nothing ties a lookup to you.</span></div>
              <div><b>Free and open source</b><span>Free to use. The code is on <a href="https://github.com/SachinSigdel/rektopsy">GitHub</a>.</span></div>
              <div><b>Says when it doesn&apos;t know</b><span>Unknown error codes are called unknown, never guessed.</span></div>
            </div>
            <div className="hm-big" aria-label={`Tested on ${EVAL.cases} real mainnet transactions`}>
              <div className="hm-cell o">
                <b>{EVAL.correctCausePct}%</b>
                <span>right cause</span>
                <small>{EVAL.cases} of {EVAL.cases} real failed mainnet transactions</small>
              </div>
              <div className="hm-cell t">
                <b>{EVAL.madeUpNumbers}</b>
                <span>untraceable numbers</span>
                <small>an AI reading the raw logs: {EVAL.baselineMadeUpNumbers}</small>
              </div>
            </div>
            <p className="hm-fine">
              How we tested: {EVAL.cases} real failed transactions is a small set, and their correct causes were labelled
              from the same logs we read, so treat this as a sanity check, not a guarantee. &ldquo;Untraceable&rdquo; means
              a number in the explanation that isn&apos;t in the transaction data.
            </p>
          </section>

          <div className="hm-word" aria-hidden="true">Rekt<span>opsy</span></div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
