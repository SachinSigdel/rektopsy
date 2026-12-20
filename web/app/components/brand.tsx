import Link from "next/link";
import type { ReactNode } from "react";

export { Pulse } from "./pulse";
// The header animates on scroll, so it lives in a client component.
export { SiteHeader } from "./site-header";

// Buttons for features that need a wallet. Rektopsy is read-only for now,
// so these are shown as the designs have them, but disabled.
export function SoonButton({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      disabled
      title="Coming soon: Rektopsy is read-only for now (no wallet, no signing)."
      className={`relative cursor-not-allowed opacity-55 ${className}`}
    >
      {children}
      <span className="absolute -top-2 -right-2 rounded-md border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[11px] leading-4 text-muted">
        Soon
      </span>
    </button>
  );
}

// Shared footer: the read-only promise, plus links to every page.
export function SiteFooter() {
  const link = "!text-faint no-underline hover:!text-text";
  return (
    <footer className="mt-auto flex flex-col gap-3 border-t border-line px-4 py-6 text-xs text-faint sm:flex-row sm:items-center sm:justify-between sm:px-12">
      <span>Read-only: no wallet connection, no signing, no keys. We only read public data.</span>
      <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
        <Link href="/" className={link}>
          Autopsy
        </Link>
        <Link href="/check" className={link}>
          Scam check
        </Link>
        <Link href="/widget" className={link}>
          Widget
        </Link>
        <Link href="/blog" className={link}>
          Blog
        </Link>
        <Link href="/docs" className={link}>
          Docs
        </Link>
        <a href="https://github.com/SachinSigdel/rektopsy" className={link}>
          GitHub
        </a>
      </nav>
    </footer>
  );
}
