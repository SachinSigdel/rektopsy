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

// Shared footer: what Rektopsy is, links to every page, the read-only promise, and the
// big wordmark (moved here from the home page so every page ends the same way).
export function SiteFooter() {
  const link = "text-[15px] !text-text-2 no-underline hover:!text-fail";
  const head = "mb-1 font-mono text-xs text-faint";
  return (
    <footer className="mt-auto overflow-hidden border-t-2 border-text px-4 pt-14 sm:px-12">
      <div className="relative z-[1] mx-auto grid max-w-[1280px] grid-cols-2 gap-10 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div className="col-span-2 flex max-w-[380px] flex-col gap-4 md:col-span-1">
          <p className="m-0 font-serif text-[30px] leading-[1.1]">
            Your transaction died. <em className="text-fail">Here&rsquo;s the autopsy.</em>
          </p>
          <p className="m-0 text-sm leading-[1.6] text-muted">
            Read-only: no wallet connection, no signing, no keys. We only read public data from Solana.
          </p>
        </div>
        <nav aria-label="Tools" className="flex flex-col gap-2">
          <span className={head}>Tools</span>
          <Link href="/" className={link}>Autopsy</Link>
          <Link href="/check" className={link}>Scam check</Link>
          <Link href="/widget" className={link}>Embed</Link>
        </nav>
        <nav aria-label="Learn" className="flex flex-col gap-2">
          <span className={head}>Learn</span>
          <Link href="/blog" className={link}>Blog</Link>
          <Link href="/docs" className={link}>Docs</Link>
        </nav>
        <nav aria-label="Project" className="flex flex-col gap-2">
          <span className={head}>Project</span>
          <a href="https://github.com/SachinSigdel/rektopsy" className={link}>GitHub</a>
          <span className="text-[15px] text-text-2">Free &amp; open source</span>
        </nav>
      </div>
      <div className="site-word" aria-hidden="true">
        Rekt<span>opsy</span>
      </div>
    </footer>
  );
}
