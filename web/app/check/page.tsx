import type { Metadata } from "next";
import { SiteFooter, SiteHeader, SiteNav } from "../components/brand";
import ScamChecker from "./scam-checker";
import ScamStory from "./scam-story";
import "../home.css";

const DESCRIPTION =
  "Paste a suspicious DM, tweet or link. Rektopsy points out the red flags, quotes the exact words, and tells you what to do.";

export const metadata: Metadata = {
  title: "Solana scam check: paste a DM, link or token name · Rektopsy",
  description: DESCRIPTION,
  alternates: { canonical: "/check" },
  openGraph: {
    title: "Scam check · Rektopsy",
    description: DESCRIPTION,
    url: "/check",
    images: [{ url: "/api/og", width: 1200, height: 630, alt: "Rektopsy" }],
  },
};

export default function CheckPage() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader>
        <SiteNav active="check" />
      </SiteHeader>
      <main className="hm flex-1">
        {/* Hero: how a fake airdrop gets you, then how the check catches it, told as you scroll. */}
        <div className="hm-wrap">
          <div className="hm-pin">
            <section className="hm-hero">
              <h1>
                <span className="hm-pre">The DM says</span>
                <span className="hm-code ss-code">jup<span className="ss-one">1</span>ter.ag</span>
                <span className="hm-post">We show you the trap.</span>
              </h1>
              <div>
                <a href="#check" className="hm-cta">Check a message</a>
              </div>
              <ScamStory />
            </section>
          </div>
        </div>

        <section id="check" className="mx-auto flex w-full max-w-[1280px] scroll-mt-24 flex-col gap-8 px-4 pt-10 pb-16 sm:px-12">
          <div className="flex max-w-[720px] flex-col gap-3">
            <h2 className="m-0 font-serif text-[56px] leading-none font-normal sm:text-[88px]">
              Check <em className="text-fail">yours.</em>
            </h2>
            <p className="m-0 text-[17px] leading-[1.6] text-muted">
              Paste a DM, tweet, Telegram message or link. Nothing you paste is stored.
            </p>
          </div>
          <ScamChecker />
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
