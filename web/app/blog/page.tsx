import type { Metadata } from "next";
import Link from "next/link";
import { POSTS, formatDate, readingMinutes } from "@/lib/blog";
import { SITE_URL } from "@/lib/site";
import { SiteFooter, SiteHeader, SiteNav } from "../components/brand";
import { JsonLd } from "../components/json-ld";
import { Reveal } from "../components/reveal";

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
      <SiteHeader>
        <SiteNav active="blog" />
      </SiteHeader>
      <main className="mx-auto flex w-full max-w-[960px] flex-1 flex-col gap-10 px-4 pt-14 pb-20 sm:px-12">
        <div className="flex max-w-[720px] flex-col gap-5">
          <span className="eyebrow">Blog</span>
          <h1 className="m-0 font-serif text-[40px] leading-[1.06] font-normal tracking-[-0.5px] sm:text-[56px]">{TITLE}</h1>
          <p className="m-0 text-[17px] leading-[1.6] text-text-2">
            Answers to the questions people actually ask about failed Solana transactions and scams. Every claim links to
            its source.
          </p>
        </div>
        <ul className="m-0 flex list-none flex-col p-0">
          {posts.map((p) => (
            <li key={p.slug} className="border-t border-line last:border-b">
              <Reveal>
              <Link href={`/blog/${p.slug}`} className="group flex flex-col gap-5 py-6 no-underline sm:flex-row sm:items-center sm:gap-8">
                <span className="flex min-w-0 flex-1 flex-col gap-2">
                  <span className="eyebrow">
                    {p.tag} · {readingMinutes(p)} min read
                  </span>
                  <span className="font-serif text-[26px] leading-[1.2] text-text group-hover:text-fail-hover">{p.title}</span>
                  <span className="text-[15px] leading-[1.6] text-muted">{p.description}</span>
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element -- prebuilt PNG from /api/og/blog */}
                <img
                  src={`/api/og/blog/${p.slug}`}
                  alt=""
                  width={1200}
                  height={630}
                  loading="lazy"
                  className="block aspect-[1200/630] h-auto w-full shrink-0 rounded-xl border border-line bg-surface transition-[border-color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:border-muted sm:w-[260px]"
                />
              </Link>
              </Reveal>
            </li>
          ))}
        </ul>
        <p className="m-0 text-xs text-faint">Last updated {formatDate(posts[0].updated ?? posts[0].published)}.</p>
      </main>
      <SiteFooter />
    </div>
  );
}
