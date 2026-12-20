"use client";

import { useEffect, useRef, useState } from "react";

// "How it works": a timeline. The line fills as you scroll and each card lights up when
// the line reaches it, each with a small looping picture of what that step does. The pictures use
// the reference transaction's real values (0x1771 = 6001, 0.5% -> 1%).
const STEPS = [
  { t: "Fetch", d: "We read the transaction from Solana's public record." },
  { t: "Examine", d: "We go through its instructions and program logs, step by step." },
  { t: "Decode", d: "We match the error code to the program's own published error list." },
  { t: "Explain", d: "An AI turns those facts into plain sentences. A check rejects any number it wasn't given." },
  { t: "Fix", d: "Fix values come from fixed rules in code, and we say when a fix is untested." },
];

function Art({ i }: { i: number }) {
  switch (i) {
    case 0:
      return (
        <div className="hw-fetch">
          <span className="sig">36V9G2…Egrcg</span>
          <span className="arrow">↓</span>
          <span className="blocks"><i /><i /><i className="hit" /><i /></span>
        </div>
      );
    case 1:
      return (
        <div className="hw-logs">
          {[70, 50, 85, 40, 65].map((w, k) => <i key={k} className={k === 3 ? "bad" : ""} style={{ width: `${w}%` }} />)}
          <span className="scan" />
        </div>
      );
    case 2:
      return (
        <div className="hw-decode">
          <b>0x1771</b><span>→</span><b className="out">6001</b>
        </div>
      );
    case 3:
      return (
        <div className="hw-type">
          <span>The price moved past your limit.</span>
        </div>
      );
    default:
      return (
        <div className="hw-fix">
          <span className="track"><i className="knob" /></span>
          <span className="labels"><span>0.5%</span><span>1%</span></span>
        </div>
      );
  }
}

export default function HowItWorks() {
  const box = useRef<HTMLOListElement>(null);
  // How many cards the line has reached so far.
  const [lit, setLit] = useState(0);

  useEffect(() => {
    const ol = box.current!;
    let raf = 0;
    const update = () => {
      raf = 0;
      // The line's tip follows a point 60% down the screen.
      const r = ol.getBoundingClientRect();
      const tip = innerHeight * 0.6 - r.top;
      ol.style.setProperty("--p", String(Math.min(1, Math.max(0, tip / r.height))));
      const items = [...ol.querySelectorAll("li")];
      setLit(items.filter((li) => li.offsetTop + 30 <= tip).length);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    raf = requestAnimationFrame(update);
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);

  return (
    <ol ref={box} className="hw">
      <span className="hw-line" aria-hidden="true" />
      {STEPS.map((s, i) => (
        <li key={s.t} className={i < lit ? "on" : ""}>
          <div className="hw-art" aria-hidden="true"><Art i={i} /></div>
          <b>{s.t}</b>
          <span>{s.d}</span>
        </li>
      ))}
    </ol>
  );
}
