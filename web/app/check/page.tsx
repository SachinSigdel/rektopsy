import type { Metadata } from "next";
import { SiteFooter, SiteHeader, SiteNav } from "../components/brand";
import ScamAct from "./scam-act";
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
        <div className="hm-wrap">
          <ScamAct />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
