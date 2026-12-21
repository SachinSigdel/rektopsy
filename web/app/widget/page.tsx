import type { Metadata } from "next";
import Link from "next/link";
import { API_URL } from "@/lib/api";
import { SITE_URL } from "@/lib/site";
import { SiteFooter, SiteHeader} from "../components/brand";
import WidgetPlayground from "./widget-playground";
import { JsonLd } from "../components/json-ld";
import { ORG, FREE, breadcrumb } from "@/lib/structured-data";

const DESCRIPTION =
  "Add Rektopsy to your app with one script tag. Try the real widget live, then copy the code.";

export const metadata: Metadata = {
  title: "Embeddable failed-transaction widget for Solana apps · Rektopsy",
  alternates: { canonical: "/widget" },
  description: DESCRIPTION,
  openGraph: {
    title: "Widget · Rektopsy",
    description: DESCRIPTION,
    url: "/widget",
    images: [{ url: "/api/og", width: 1200, height: 630, alt: "Rektopsy" }],
  },
};

export default function WidgetPage() {
  return (
    <div className="flex flex-1 flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "SoftwareApplication",
              name: "Rektopsy widget",
              url: `${SITE_URL}/widget`,
              description: DESCRIPTION,
              applicationCategory: "DeveloperApplication",
              operatingSystem: "Web",
              isAccessibleForFree: true,
              offers: FREE,
              license: "https://opensource.org/licenses/MIT",
              codeRepository: "https://github.com/SachinSigdel/rektopsy",
              publisher: ORG,
            },
            breadcrumb("Embed", "/widget"),
          ],
        }}
      />
      <SiteHeader active="widget" />
      <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col gap-10 px-4 pt-12 pb-16 sm:px-12">
        <div className="flex flex-col gap-6">
          <span className="pg-sticker green">For apps, wallets and explorers</span>
          <h1 className="pg-title">
            Explain failures<br />
            <em>inside your app.</em>
          </h1>
          <p className="pg-lede">
            One script tag adds the Rektopsy widget to any page. Your users see why their transaction failed, the
            fix, and whether their funds are safe, without leaving your app. This is the real widget, calling the
            live API: try it, then copy the code.
          </p>
        </div>
        <WidgetPlayground apiUrl={API_URL} siteUrl={SITE_URL} />
        <p className="m-0 text-sm text-muted">
          All attributes, <code className="font-mono text-text-2">Rektopsy.attach()</code> and events are in the{" "}
          <Link href="/docs#widget" className="no-underline">
            widget docs
          </Link>
          .
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
