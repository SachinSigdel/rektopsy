"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { ThemeToggle } from "./theme-toggle";
import { SiteMenu, type Section } from "./site-menu";

// Sticky header. At the top it blends into the page; once the page scrolls it
// fades in a blurred background, border and shadow.
// Its height never changes, so nothing below it jumps.
export function SiteHeader({ children, active, float }: { children?: ReactNode; active?: Section; float?: boolean }) {
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      // A floating header stays clear until the pinned hero (.hm-pin) has scrolled away.
      const pin = float ? document.querySelector<HTMLElement>(".hm-pin") : null;
      setStuck(pin ? pin.getBoundingClientRect().bottom < innerHeight + 4 : window.scrollY > 4);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [float]);

  return (
    <header
      data-stuck={stuck || undefined}
      className={`group/header ${float ? "fixed inset-x-0" : "sticky"} top-0 z-40 flex min-h-[72px] flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b px-4 py-3 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 ease-out motion-reduce:transition-none sm:px-12 ${
        stuck
          ? "border-line bg-bg/85 shadow-[0_10px_30px_-14px_var(--header-shadow)] backdrop-blur-md"
          : "border-transparent bg-transparent"
      }`}
    >
      <Link href="/" className="logo" aria-label="Rektopsy home">
        <span className="logo-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path pathLength={1} d="M2.5 12.5h4.5l2-4.5 3 9 2.5-7 1.5 2.5h5.5" />
          </svg>
        </span>
        <span className="logo-word"><em>Rekt</em>opsy</span>
      </Link>
      <div className="flex flex-wrap items-center gap-3 sm:gap-5">
        {children}
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <SiteMenu active={active} />
        </div>
      </div>
    </header>
  );
}
