import type { Metadata } from "next";
import Link from "next/link";
import { POSTS, formatDate, readingMinutes } from "@/lib/blog";
import { SITE_URL } from "@/lib/site";
import { SiteFooter, SiteHeader} from "../components/brand";
import { JsonLd } from "../components/json-ld";

const TITLE = "Solana transaction errors, fees and scams, explained";
const DESCRIPTION =
  "Plain-English guides to why Solana transactions fail, what the error codes mean, why you still paid a fee, and how to spot wallet drainers and fake support.";

export const metadata: Metadata = {
  title: `${TITLE} · Rektopsy blog`,
  description: DESCRIPTION,
  alternates: { canonical: "/blog" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/blog",
    type: "website",
    images: [{ url: "/api/og", width: 1200, height: 630, alt: "Rektopsy" }],
  },
};

export default function BlogIndex() {
  const posts = [...POSTS].sort((a, b) => b.published.localeCompare(a.published)); // stable: same-day posts keep their order
  return (
    <div className="flex flex-1 flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Blog",
          name: "Rektopsy blog",
          url: `${SITE_URL}/blog`,
          description: DESCRIPTION,
          blogPost: posts.map((p) => ({
            "@type": "BlogPosting",
            headline: p.title,
            url: `${SITE_URL}/blog/${p.slug}`,
            datePublished: p.published,
          })),
        }}
      />
      <SiteHeader active="blog" />
      <main className="mx-auto flex w-full max-w-[1180px] flex-1 flex-col gap-14 px-4 pt-12 pb-20 sm:px-12">
        <div className="flex flex-col gap-6">
          <span className="pg-sticker">Blog</span>
          <h1 className="pg-title">
            Solana errors, fees and scams, <em>explained.</em>
          </h1>
          <p className="pg-lede">
            Answers to the questions people actually ask about failed Solana transactions and scams. Every claim links to
            its source.
          </p>
        </div>
        <ul className="m-0 grid list-none grid-cols-1 gap-7 p-0 md:grid-cols-2">
          {posts.map((p, i) => (
            <li key={p.slug} className={i === 0 ? "md:col-span-2" : ""}>
              <Link
                href={`/blog/${p.slug}`}
                className={`pg-card flex h-full flex-col overflow-hidden ${i === 0 ? "md:flex-row" : ""}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- prebuilt PNG from /api/og/blog */}
                <img
                  src={`/api/og/blog/${p.slug}`}
                  alt=""
                  width={1200}
                  height={630}
                  loading={i < 3 ? "eager" : "lazy"}
                  className={`block aspect-[1200/630] h-auto w-full shrink-0 border-b-2 border-text bg-surface-2 object-cover ${
                    i === 0 ? "md:w-[56%] md:border-r-2 md:border-b-0" : ""
                  }`}
                />
                <span className="flex flex-1 flex-col gap-3 p-6">
                  <span className="font-mono text-xs text-muted">
                    <b className="font-medium text-fail-text">{p.tag}</b> · {readingMinutes(p)} min read
                  </span>
                  <span className={`font-serif leading-[1.12] ${i === 0 ? "text-[34px]" : "text-[27px]"}`}>{p.title}</span>
                  <span className="text-[15px] leading-[1.55] text-muted">{p.description}</span>
                  <span className="mt-auto pt-2 text-sm font-medium text-fail-text">Read →</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="m-0 text-xs text-faint">Last updated {formatDate(posts[0].updated ?? posts[0].published)}</p>
      </main>
      <SiteFooter />
    </div>
  );
}
