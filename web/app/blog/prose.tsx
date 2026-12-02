import Link from "next/link";
import type { ReactNode } from "react";
import type { Block } from "@/lib/blog";

// Inline markup in post text: `code`, **bold**, [text](href). Post text is ours
// (lib/blog.ts), and it is rendered as React text nodes, never as HTML.
const INLINE = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)]+)\)/g;

export function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const key = m.index;
    if (m[1]) {
      out.push(
        <code key={key} className="rounded border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[0.88em] text-text-2">
          {m[1]}
        </code>,
      );
    } else if (m[2]) {
      out.push(
        <strong key={key} className="font-medium text-text">
          {m[2]}
        </strong>,
      );
    } else {
      const href = m[4];
      out.push(
        href.startsWith("/") ? (
          <Link key={key} href={href}>
            {m[3]}
          </Link>
        ) : (
          <a key={key} href={href} rel="noopener noreferrer">
            {m[3]}
          </a>
        ),
      );
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function Prose({ blocks }: { blocks: Block[] }) {
  return (
    <div className="flex flex-col gap-5 text-[17px] leading-[1.7] text-text-2">
      {blocks.map((b, i) => {
        if ("h2" in b)
          return (
            <h2 key={i} id={slugify(b.h2)} className="mt-6 mb-0 scroll-mt-24 font-serif text-[30px] leading-[1.15] font-normal text-text">
              {b.h2}
            </h2>
          );
        if ("p" in b) return <p key={i} className="m-0">{inline(b.p)}</p>;
        if ("ul" in b || "ol" in b) {
          const items = "ul" in b ? b.ul : b.ol;
          const Tag = "ul" in b ? "ul" : "ol";
          return (
            <Tag key={i} className={`m-0 flex flex-col gap-2 pl-6 ${"ul" in b ? "list-disc" : "list-decimal"} marker:text-faint`}>
              {items.map((it, j) => (
                <li key={j} className="pl-1">
                  {inline(it)}
                </li>
              ))}
            </Tag>
          );
        }
        if ("code" in b)
          return (
            <pre key={i} className="m-0 overflow-x-auto rounded-[10px] border border-line bg-surface p-4 font-mono text-[13px] leading-6 text-log">
              {b.code}
            </pre>
          );
        return (
          <p key={i} className="m-0 rounded-[10px] border border-fix-border bg-fix-bg px-5 py-4 text-[15px] leading-[1.6] text-fix-body">
            {inline(b.note)}
          </p>
        );
      })}
    </div>
  );
}
