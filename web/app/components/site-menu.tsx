"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Post } from "@/lib/blog";

// The site menu: a square button at the top right opens a dark panel of big links,
// with the latest blog posts stacked beside it on wide screens. Rendered into <body>
// because the header's backdrop blur would otherwise trap the fixed panel inside it.
export type Section = "home" | "docs" | "check" | "widget" | "blog";

const LINKS: { href: string; label: string; key: Section }[] = [
  { href: "/", label: "Autopsy", key: "home" },
  { href: "/check", label: "Scam check", key: "check" },
  { href: "/widget", label: "Embed", key: "widget" },
  { href: "/docs", label: "Docs", key: "docs" },
  { href: "/blog", label: "Blog", key: "blog" },
];

type Card = Pick<Post, "slug" | "title" | "tag" | "published" | "description">;

export function SiteMenu({ active }: { active?: Section }) {
  const [open, setOpen] = useState(false);
  const [posts, setPosts] = useState<Card[]>([]);
  const panel = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  function show() {
    setOpen(true);
    // The posts are only loaded the first time the menu opens, so pages don't carry them.
    if (!posts.length) {
      import("@/lib/blog").then(({ POSTS }) =>
        setPosts(
          [...POSTS]
            .sort((a, b) => (b.updated ?? b.published).localeCompare(a.updated ?? a.published))
            .slice(0, 3)
            .map(({ slug, title, tag, published, description }) => ({ slug, title, tag, published, description })),
        ),
      );
    }
  }

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("a, button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      // keep keyboard focus inside the panel while it's open
      if (e.key === "Tab" && panel.current) {
        const f = [...panel.current.querySelectorAll<HTMLElement>("a, button")];
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    addEventListener("keydown", onKey);
    const btn = button.current;
    return () => {
      document.body.style.overflow = prev;
      removeEventListener("keydown", onKey);
      btn?.focus();
    };
  }, [open]);

  return (
    <>
      <button
        ref={button}
        type="button"
        onClick={show}
        aria-label="Open menu"
        aria-expanded={open}
        className="sm-btn"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <path d="M5 9h14M5 15h14" />
        </svg>
      </button>
      {open &&
        createPortal(
          <div className="sm-root theme-dark" role="dialog" aria-modal="true" aria-label="Menu">
            <button type="button" className="sm-scrim" aria-label="Close menu" tabIndex={-1} onClick={() => setOpen(false)} />
            <div ref={panel} className="sm-wrap">
              {posts.length > 0 && (
                <aside className="sm-cards" aria-label="Latest from the blog">
                  {posts.map((p, i) => (
                    <Link key={p.slug} href={`/blog/${p.slug}`} className="sm-card" style={{ "--i": i } as React.CSSProperties} onClick={() => setOpen(false)}>
                      <span className="sm-card-top">
                        <b>{p.tag}</b> → {new Date(p.published).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                      </span>
                      <span className="sm-card-title">{p.title}</span>
                      <span className="sm-card-d">{p.description}</span>
                    </Link>
                  ))}
                  <Link href="/blog" className="sm-more" style={{ "--i": 3 } as React.CSSProperties} onClick={() => setOpen(false)}>
                    All posts <span aria-hidden="true">→</span>
                  </Link>
                </aside>
              )}
              <nav className="sm-panel" aria-label="Site">
                <button type="button" className="sm-close" aria-label="Close menu" onClick={() => setOpen(false)}>✕</button>
                <ul>
                  {LINKS.map((l, i) => (
                    <li key={l.key} style={{ "--i": i } as React.CSSProperties}>
                      <Link
                        href={l.href}
                        aria-current={active === l.key ? "page" : undefined}
                        onClick={() => setOpen(false)}
                      >
                        {l.label}
                        <span aria-hidden="true">{active === l.key ? "↘" : "→"}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="sm-foot">
                  <span>Elsewhere</span>
                  <a href="https://github.com/SachinSigdel/rektopsy">GitHub</a>
                  <a href="/llms.txt">llms.txt</a>
                  <p>Free · read-only · no wallet connection, no signing, no keys.</p>
                </div>
              </nav>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
