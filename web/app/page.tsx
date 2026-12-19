import { API_URL } from "@/lib/api";
import { EVAL } from "@/lib/eval-stats";
import type { Metadata } from "next";
import Link from "next/link";
import { SITE_HOST, SITE_URL } from "@/lib/site";
import { JsonLd } from "./components/json-ld";
import { ChainArt, FixArt, ReceiptArt } from "./components/feature-art";
import { Reveal } from "./components/reveal";
import { SiteHeader, SiteNav, SiteFooter } from "./components/brand";
import EmbedDemo from "./components/embed-demo";
import HeroDemo from "./components/hero-demo";
import HeroPulse from "./components/hero-pulse";
import SignatureForm from "./signature-form";

// Reference transaction (real user, Jupiter slippage at 0.5%): used for the share-card example.
const EXAMPLE_SIG = "36V9G2WgBdWsZNdgsb1V2U4jJ9xGfNC5ehv9YeKrGnvhXjKNTgcBoJian5VtRNFBHYegjhbRWtQ1eBwmqXJEgrcg";

const FEATURES = [
  {
    Art: ChainArt,
    title: "Read from the chain, not guessed",
    body: "We fetch the transaction and its program logs from Solana, so every fact comes from the chain itself.",
  },
  {
    Art: FixArt,
    title: "A fix, not an error code",
    body: "Every verdict ends with what to change, and the exact value to change it to when the chain shows it.",
  },
  {
    Art: ReceiptArt,
    title: "Receipts attached",
    body: "Each claim links to the instruction and log line it came from. The AI writes sentences; it never supplies a number.",
  },
];

function Check({ className = "" }: { className?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--fix)" strokeWidth="1.75"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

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
      {/* Live background behind the header and hero; fades out before the feature cards. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[760px] [mask-image:linear-gradient(to_bottom,black_55%,transparent)]"
      >
        <HeroPulse />
        {/* A dark wash behind the text column keeps the copy readable over the trace. */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_46%_52%_at_26%_50%,var(--bg)_40%,transparent_100%)] opacity-90" />
      </div>
      <SiteHeader>
        <SiteNav />
      </SiteHeader>

      <main className="mx-auto w-full max-w-[1280px] flex-1">
        {/* Hero and features share one grid so the demo window can stay pinned (lg+) while the
            copy and the three features scroll past it, like the editor window on code.visualstudio.com. */}
        <section className="flex flex-col gap-12 px-4 pt-12 sm:px-12 lg:grid lg:grid-cols-[600px_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-0">
          <div className="flex flex-col gap-6 lg:col-start-1 lg:row-start-1">
            <span className="eyebrow">Solana transaction forensics</span>

            <h1 className="m-0 font-serif text-[44px] leading-[1.04] font-normal tracking-[-0.5px] sm:text-[68px]">
              Your transaction died
              <br />
              <span className="text-muted">Here is the autopsy</span>
            </h1>

            <p className="m-0 max-w-[576px] text-lg leading-7 text-text-2">
              Paste a failed signature. We read it from the chain, decode the program logs, and tell you
              in plain language what killed it, the exact setting to change before you retry, and whether
              your funds are safe.
            </p>

            <SignatureForm />

            <Link href="/check" className="self-start text-sm !text-muted no-underline hover:!text-text">
              Got a strange DM or airdrop instead? Check it for scams &rarr;
            </Link>
          </div>

          <aside className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <div className="flex flex-col gap-3 lg:sticky lg:top-24">
              <HeroDemo host={SITE_HOST} />
              <p className="m-0 px-1 text-xs leading-4 text-faint">
                Tested on {EVAL.cases} real mainnet transactions: the right cause in {EVAL.correctCausePct}%,{" "}
                {EVAL.madeUpNumbers} made-up numbers ({EVAL.baselineMadeUpNumbers} when an LLM reads the raw logs).
              </p>
            </div>
          </aside>

          <div className="grid grid-cols-1 gap-8 pt-8 pb-12 sm:grid-cols-3 lg:col-start-1 lg:row-start-2 lg:grid-cols-1 lg:gap-14 lg:pt-28 lg:pb-28">
            {FEATURES.map((f) => (
              <Reveal key={f.title} className="flex flex-col gap-2 border-t border-line pt-6 lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:items-start lg:gap-x-8">
                <div className="rounded-xl border border-line-2 bg-surface/60 px-4 pt-4 pb-1 lg:row-span-2">
                  <f.Art />
                </div>
                <span className="mt-2 text-[15px] font-medium lg:mt-0">{f.title}</span>
                <span className="text-sm leading-[1.6] text-muted">{f.body}</span>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="scam-check" className="scroll-mt-24 px-4 pt-4 sm:px-12">
          <div className="grid grid-cols-1 gap-8 rounded-2xl border border-line bg-surface p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center">
            <div className="flex flex-col gap-3">
              <span className="eyebrow">Scam check</span>
              <h2 className="m-0 font-serif text-[32px] leading-[1.1] font-normal">
                Check the DM before it costs you
              </h2>
              <p className="m-0 max-w-[520px] text-[15px] leading-[1.6] text-muted">
                Paste a message, a link or an airdropped token&apos;s name. We look for the patterns behind crypto
                scams, check links against public phishing lists, and quote the exact words that gave it away. No
                chatbot is involved, and it never says &ldquo;safe&rdquo;.
              </p>
              <ul className="m-0 mt-1 flex list-none flex-col gap-2 p-0 text-sm text-text-2">
                {[
                  "Seed phrase requests, fake support, send\u20111\u2011get\u20112",
                  "Look-alike links like jup1ter.ag, and ~460k known phishing domains",
                  "A trained model as a second opinion, with the words behind its score",
                ].map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-faint" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/check"
                className="mt-2 flex h-11 items-center self-start rounded-xl bg-fail px-6 text-sm font-medium !text-fail-ink no-underline hover:bg-fail-hover"
              >
                Check a message
              </Link>
            </div>

            {/* A copy of the live result for the "fake airdrop" example on /check, replayed as a scan. */}
            <Reveal>
            <div aria-hidden="true" className="on-reveal flex flex-col gap-4 rounded-xl border border-line-2 bg-bg p-5">
              <div className="flex items-center justify-between">
                <span className="font-serif text-[22px]">This looks like a scam.</span>
                <span className="rise-in inline-flex h-6 items-center gap-2 rounded-lg border border-fail-border bg-fail-bg px-2.5 text-xs text-fail-text" style={{ "--d": "1700ms" } as React.CSSProperties}>
                  <span className="size-1.5 rounded-full bg-fail" />
                  Likely scam
                </span>
              </div>
              <p className="relative m-0 overflow-hidden rounded-lg border border-line-2 bg-surface px-4 py-3 text-sm leading-[1.65] text-text-2">
                <span className="scan-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-[linear-gradient(90deg,transparent,color-mix(in_srgb,var(--fail)_14%,transparent),transparent)]" style={{ "--d": "200ms" } as React.CSSProperties} />
                Congrats! <mark className="mark-in rounded-[3px] bg-transparent px-0.5 text-inherit" style={{ "--d": "700ms" } as React.CSSProperties}>You&apos;re eligible</mark> for
                the JUP airdrop.{" "}
                <mark className="mark-in rounded-[3px] bg-transparent px-0.5 text-inherit" style={{ "--d": "1100ms" } as React.CSSProperties}>
                  Connect your wallet at https://jup1ter.ag/claim before it expires
                </mark>{" "}
                in 1 hour.
              </p>
              {[
                ["Link imitates a real site", "In jup1ter.ag, “jup1ter” is spelled to look like “jupiter”. The real site is jup.ag."],
                ["Connect or sign to claim something", "Fake airdrop and migration sites ask you to connect and sign. The signature hands over your tokens."],
              ].map(([title, why], i) => (
                <div key={title} className="rise-in flex gap-2.5" style={{ "--d": `${1900 + i * 220}ms` } as React.CSSProperties}>
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-fail" />
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium">{title}</span>
                    <span className="text-[13px] leading-5 text-muted">{why}</span>
                  </div>
                </div>
              ))}
              <div className="rise-in rounded-lg border border-fix-border bg-fix-bg px-4 py-3 text-[13px] leading-5 text-fix-body" style={{ "--d": "2500ms" } as React.CSSProperties}>
                <span className="font-mono text-xs text-fix-text">What to do · </span>
                Don&apos;t open the link. Type the real address yourself: jup.ag.
              </div>
            </div>
            </Reveal>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 px-4 pt-4 pb-14 sm:px-12 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div id="embed" className="flex scroll-mt-24 flex-col gap-3 rounded-2xl border border-line bg-surface p-6 sm:p-8">
            <span className="eyebrow">Embed</span>
            <h2 className="m-0 font-serif text-[32px] leading-[1.1] font-normal">
              Put the autopsy where the failure happens
            </h2>
            <p className="m-0 max-w-[620px] text-[15px] leading-[1.6] text-muted">
              One script tag adds a self-contained widget to any site. Its styles can&apos;t clash with
              yours, and it fires <code className="font-mono text-text-2">rektopsy:result</code> events
              your app can listen to.
            </p>
            <EmbedDemo apiUrl={API_URL} className="flex-1" />
            <div className="mt-1 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <Link href="/widget" className="no-underline">
                Try the live widget &rarr;
              </Link>
              <Link href="/docs#widget" className="!text-muted no-underline hover:!text-text">
                Widget docs
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div id="pricing" className="flex scroll-mt-24 flex-col gap-3 rounded-2xl border border-line bg-surface p-6 sm:p-8">
              <span className="eyebrow">Pricing</span>
              <h2 className="m-0 font-serif text-[56px] leading-none font-normal">Free</h2>
              <p className="m-0 text-[15px] leading-[1.6] text-muted">
                Rektopsy only reads public transaction data, so there is nothing to pay for.
              </p>
              <ul className="m-0 mt-1 flex list-none flex-col gap-2.5 p-0 text-sm">
                {["No wallet connection", "No signing, no keys", "No fees, no account", "Open source, MIT licensed"].map(
                  (item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <Check />
                      {item}
                    </li>
                  ),
                )}
              </ul>
              <Link href="/docs" className="pt-3 text-sm no-underline">
                Read the docs &rarr;
              </Link>
            </div>

            <Link
              href={`/report?sig=${EXAMPLE_SIG}`}
              className="group flex flex-col gap-3 rounded-2xl border border-line bg-surface p-6 !text-text no-underline transition-colors duration-150 hover:border-muted sm:p-8"
            >
              <span className="eyebrow">Share cards</span>
              <p className="m-0 text-[15px] leading-[1.6] text-muted">
                Every report comes with an image for X and Discord: the cause and the fix, straight from the chain.
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element -- generated PNG */}
              <img
                src={`/api/og?sig=${EXAMPLE_SIG}`}
                alt="Example share card: the price moved further than you allowed. Fix: raise slippage to 1%."
                loading="lazy"
                className="block aspect-[1200/630] w-full rounded-xl border border-line-2 bg-bg object-cover"
              />
              <span className="text-sm text-fail group-hover:text-fail-hover">See the full report &rarr;</span>
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
