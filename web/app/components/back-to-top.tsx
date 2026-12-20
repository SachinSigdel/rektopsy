"use client";

import { useEffect, useState } from "react";

// A round "back to top" button, bottom right, shown once you've scrolled past the first screen.
export default function BackToTop() {
  const [show, setShow] = useState(false);
  // At the very bottom, lift above the footer so its links stay clickable.
  const [lift, setLift] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShow(scrollY > innerHeight);
      setLift(scrollY + innerHeight > document.documentElement.scrollHeight - 90);
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      aria-label="Back to top"
      title="Back to top"
      tabIndex={show ? 0 : -1}
      onClick={() => {
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
      }}
      className={`fixed right-5 bottom-5 z-50 flex size-12 cursor-pointer items-center justify-center rounded-full border-2 border-text bg-fail text-fail-ink shadow-[4px_4px_0_var(--text)] transition-all duration-300  sm:right-8 sm:bottom-8 ${
        show ? (lift ? "-translate-y-16 opacity-100" : "opacity-100") : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
