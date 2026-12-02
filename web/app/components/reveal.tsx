"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Fades its content up the first time it scrolls into view, and starts any
// `.on-reveal` animations inside it. Without JS (or with reduced motion) the
// content is simply shown: see `.reveal` in globals.css.
export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const show = () => {
      el.style.transitionDelay = `${delay}ms`;
      el.dataset.shown = "";
    };
    if (!("IntersectionObserver" in window)) return show();
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          show();
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [delay]);
  return (
    <div ref={ref} className={`reveal ${className}`}>
      {children}
    </div>
  );
}
