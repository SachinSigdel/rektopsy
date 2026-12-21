import type { Metadata } from "next";
import { SiteFooter, SiteHeader} from "../components/brand";
import ScamAct from "./scam-act";
import { JsonLd } from "../components/json-ld";
import { SITE_URL } from "@/lib/site";
import { ORG, FREE, breadcrumb } from "@/lib/structured-data";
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
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebApplication",
              name: "Rektopsy scam check",
              url: `${SITE_URL}/check`,
              description: DESCRIPTION,
              applicationCategory: "SecurityApplication",
              operatingSystem: "Web",
              isAccessibleForFree: true,
              offers: FREE,
              publisher: ORG,
              featureList: [
                "Flags requests for a secret recovery phrase or private key",
                "Flags fake support, fake threats and pressure to hurry",
                "Flags airdrops and rewards that send you to a website",
                "Checks links against MetaMask, Phantom and ScamSniffer phishing lists",
                "Flags look-alike domains, link shorteners and look-alike letters",
              ],
            },
            breadcrumb("Scam check", "/check"),
          ],
        }}
      />
      <SiteHeader active="check" float />
      <main className="hm flex-1">
        <div className="hm-wrap">
          <ScamAct />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
