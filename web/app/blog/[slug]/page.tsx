import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { POSTS, formatDate, getPost, readingMinutes } from "@/lib/blog";
import { SITE_URL } from "@/lib/site";
import { SiteFooter, SiteHeader, SiteNav } from "../../components/brand";
import { JsonLd } from "../../components/json-ld";
import { Prose, slugify } from "../prose";

export const dynamicParams = false; // only the posts in lib/blog.ts exist

export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  const url = `/blog/${post.slug}`;
  return {
    title: `${post.title} · Rektopsy`,
    description: post.description,
    keywords: post.keywords,
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.description,
      url,
      type: "article",
      publishedTime: post.published,
      modifiedTime: post.updated ?? post.published,
      images: [{ url: `/api/og/blog/${post.slug}`, width: 1200, height: 630, alt: post.title }],
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.description,
      images: [`/api/og/blog/${post.slug}`] },
  };
}

const CTA = {
  autopsy: {
    title: "Have a failed transaction?",
    body: "Paste its signature. Rektopsy reads the logs and tells you the cause, the exact fix, and whether your funds are safe, with every claim traced to a log line.",
    href: "/",
    label: "Run an autopsy",
  },
  check: {
    title: "Got a message that feels off?",
    body: "Paste the DM, tweet, link or token name. Rektopsy's scam check points out the red flags and quotes the exact words, without you opening anything.",
    href: "/check",
    label: "Check a message",
  },
};

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const url = `${SITE_URL}/blog/${post.slug}`;
  const headings = post.body.flatMap((b) => ("h2" in b ? [b.h2] : []));
  const related = POSTS.filter((p) => p.slug !== post.slug)
    .sort((a, b) => Number(b.tag === post.tag) - Number(a.tag === post.tag))
    .slice(0, 3);
  const cta = CTA[post.cta];
  const strip = (s: string) => s.replace(/`|\*\*/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

  return (
    <div className="flex flex-1 flex-col">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BlogPosting",
              headline: post.title,
              description: post.description,
              datePublished: post.published,
              dateModified: post.updated ?? post.published,
              url,
              mainEntityOfPage: url,
              keywords: post.keywords.join(", "),
              image: `${SITE_URL}/api/og/blog/${post.slug}`,
              author: { "@type": "Organization", name: "Rektopsy", url: SITE_URL },
              publisher: { "@type": "Organization", name: "Rektopsy", url: SITE_URL },
              citation: post.sources.map((s) => s.href),
            },
            {
              "@type": "FAQPage",
              mainEntity: post.faq.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Rektopsy", item: SITE_URL },
                { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
                { "@type": "ListItem", position: 3, name: post.title, item: url },
              ],
            },
          ],
        }}
      />
      <SiteHeader>
        <SiteNav active="blog" />
      </SiteHeader>
      <main className="mx-auto flex w-full max-w-[1120px] flex-1 gap-14 px-4 pt-12 pb-20 sm:px-12">
        <article className="flex min-w-0 max-w-[720px] flex-1 flex-col gap-8">
          <nav aria-label="Breadcrumb" className="eyebrow">
            <Link href="/blog" className="!text-muted no-underline hover:!text-text">
              Blog
            </Link>{" "}
            / {post.tag}
          </nav>
          <header className="flex flex-col gap-4">
            <h1 className="m-0 font-serif text-[36px] leading-[1.08] font-normal tracking-[-0.4px] sm:text-[48px]">
              {post.title}
            </h1>
            <p className="m-0 text-[18px] leading-[1.6] text-text-2">{post.description}</p>
            <p className="eyebrow m-0">
              <time dateTime={post.published}>{formatDate(post.published)}</time> · {readingMinutes(post)} min read
            </p>
          </header>

          {/* eslint-disable-next-line @next/next/no-img-element -- prebuilt PNG from /api/og/blog */}
          <img
            src={`/api/og/blog/${post.slug}`}
            alt={`${post.art.big}: ${post.art.caption}`}
            width={1200}
            height={630}
            className="rise-in block aspect-[1200/630] h-auto w-full rounded-2xl border border-line bg-surface"
          />

          <Prose blocks={post.body} />

          <section aria-labelledby="faq" className="flex flex-col gap-4">
            <h2 id="faq" className="m-0 mt-6 font-serif text-[30px] leading-[1.15] font-normal">
              Quick answers
            </h2>
            {post.faq.map((f) => (
              <details key={f.q} className="rounded-[10px] border border-line bg-surface px-5 py-4">
                <summary className="cursor-pointer text-[16px] text-text">{f.q}</summary>
                <p className="m-0 mt-3 text-[15px] leading-[1.6] text-text-2">{f.a}</p>
              </details>
            ))}
          </section>

          <aside className="flex flex-col gap-3 rounded-[12px] border border-fail-border bg-fail-bg p-6">
            <h2 className="m-0 font-serif text-[26px] leading-[1.15] font-normal text-text">{cta.title}</h2>
            <p className="m-0 text-[15px] leading-[1.6] text-text-2">{cta.body}</p>
            <Link
              href={cta.href}
              className="mt-1 inline-flex h-11 w-fit items-center rounded-[10px] bg-fail px-5 text-sm font-medium !text-fail-ink no-underline hover:bg-fail-hover"
            >
              {cta.label}
            </Link>
          </aside>

          <section aria-labelledby="sources" className="flex flex-col gap-3">
            <h2 id="sources" className="eyebrow m-0">
              Sources
            </h2>
            <ul className="m-0 flex flex-col gap-1.5 pl-5 text-[14px] leading-[1.6] text-muted">
              {post.sources.map((s) => (
                <li key={s.href}>
                  <a href={s.href} rel="noopener noreferrer" className="!text-muted hover:!text-text">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="related" className="flex flex-col gap-3 border-t border-line pt-8">
            <h2 id="related" className="eyebrow m-0">
              Keep reading
            </h2>
            {related.map((p) => (
              <Link key={p.slug} href={`/blog/${p.slug}`} className="font-serif text-[22px] leading-[1.25] !text-text no-underline hover:!text-fail-hover">
                {strip(p.title)}
              </Link>
            ))}
          </section>
        </article>

        {headings.length > 2 && (
          <nav aria-label="On this page" className="sticky top-24 hidden h-fit w-[220px] shrink-0 flex-col gap-2 lg:flex">
            <span className="eyebrow">On this page</span>
            {headings.map((h) => (
              <a key={h} href={`#${slugify(h)}`} className="text-[13px] leading-[1.5] !text-muted no-underline hover:!text-text">
                {h}
              </a>
            ))}
          </nav>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
