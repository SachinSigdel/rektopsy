"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type React from "react";

// The autopsy of the reference transaction (real user, Jupiter slippage at 0.5%), told on
// top of the hero. At rest (beat 0) the hero is the plain design; the story adds callouts
// around the giant "0x1771" and then clears away. Every value is from that tx:
//   127 log lines                              tx block of the API response
//   0x1771 = 6001 = SlippageToleranceExceeded  Jupiter's on-chain IDL
//   0.5% -> 1% (50 -> 100 bps)                 instructions[8] + fixes.py rule
//   0.000019 SOL fee                           meta.fee (19000 lamports)

const LOG = [
  "JUP6Lk…aV4 invoke [1]", "log: Instruction: Route", "CAMMCz…WqK invoke [2]", "log: Instruction: SwapV2",
  "Tokenz…uEb consumed 3710 of 1160055 compute units", "CAMMCz…WqK consumed 53956 of 1208034 compute units",
  "JUP6Lk…aV4 consumed 106 of 1152041 compute units", "Tokenkeg…VQ5DA invoke [1]", "log: Instruction: SyncNative",
  "ATokenGPvb…8knL invoke [1]", "log: CreateIdempotent", "JUP6Lk…aV4 consumed 184312 of 1335362 compute units",
  "JUP6Lk…aV4 failed: custom program error: 0x1771",
];

const LOG_LINES = 127;

// Scroll-driven: the hero is pinned inside a tall .hm-pin block, and how far you have
// scrolled through it (0..1) picks the beat. Scrolling back up plays it backwards.
// beat: 0 rest · 1 read · 2 decode · 3 cause · 4 fix · 5 funds · 6 check
const STEPS = [0.04, 0.22, 0.38, 0.52, 0.66, 0.8]; // progress where beats 1..6 start

// What each beat means, in plain words (the caption under the button).
const CAPTIONS = [
  "",
  "Your swap failed. We read all 127 lines of its log, straight from Solana.",
  "It ends in error 0x1771. Jupiter's own error list says 6001 means: slippage limit hit.",
  "The price moved more than the 0.5% you allowed, so Jupiter cancelled the swap.",
  "The fix: get a fresh quote. If it fails again, you can allow 1%, but you may get a worse price.",
  "Your money is safe: no tokens moved. Only the 0.000019 SOL network fee was charged.",
  "Every number here was read from the chain. The AI only writes the sentences.",
];

type Pt = { x: number; y: number };
type Wire = { from: Pt; to: Pt };

function Tick({ show }: { show: boolean }) {
  return <span className={`hs-tick ${show ? "on" : ""}`} aria-hidden="true">✓</span>;
}

export default function HeroStory() {
  const box = useRef<HTMLDivElement>(null);
  const [beat, setBeat] = useState(0);
  const [count, setCount] = useState(LOG_LINES);
  const [progress, setProgress] = useState(0);
  const [wires, setWires] = useState<Record<string, Wire>>({});

  useEffect(() => {
    const pin = box.current!.closest<HTMLElement>(".hm-pin")!;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = pin.getBoundingClientRect();
      const run = Math.max(1, r.height - innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / run));
      const b = STEPS.filter((s) => p >= s).length;
      // The sticker counts the log lines while they scroll past (beat 1).
      const read = (p - STEPS[0]) / (STEPS[1] - STEPS[0]);
      setProgress(p);
      setBeat(b);
      setCount(b === 1 ? Math.round(LOG_LINES * Math.min(1, Math.max(0, read))) : LOG_LINES);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);

  // Drama on the hero itself (it is our parent): state classes for the code, plus a red flash when it dies and a thud each time a callout lands.
  const last = useRef(0);
  useEffect(() => {
    const hero = box.current!.parentElement!;
    hero.classList.toggle("hs-reading", beat === 1);
    hero.classList.toggle("hs-open", beat >= 2);
    hero.classList.toggle("hs-done", beat >= 6);
    const kick = (c: string) => { hero.classList.remove(c); void hero.offsetWidth; hero.classList.add(c); };
    if (beat > last.current) {
      if (beat === 1) kick("hs-flash-on");
      if (beat >= 2) kick("hs-thud");
    }
    last.current = beat;
  }, [beat]);

  // Leader lines: from each callout's inner edge to a point on the giant code.
  useLayoutEffect(() => {
    const el = box.current!;
    const measure = () => {
      const hero = el.getBoundingClientRect();
      // The glyphs, not the line box: "0x1" is far narrower than the line it sits on.
      const range = document.createRange();
      range.selectNodeContents(el.parentElement!.querySelector(".hm-code")!);
      const code = range.getBoundingClientRect();
      const rel = (x: number, y: number) => ({ x: x - hero.left, y: y - hero.top });
      const at = (k: string, side: "l" | "r") => {
        // Layout box, not getBoundingClientRect: hidden callouts are scaled and moved.
        const c = el.querySelector<HTMLElement>(`[data-c="${k}"]`)!;
        return { x: side === "l" ? c.offsetLeft : c.offsetLeft + c.offsetWidth, y: c.offsetTop + c.offsetHeight / 2 };
      };
      const w = code.width, h = code.height;
      setWires({
        decode: { from: at("decode", "l"), to: rel(code.left + w * 0.72, code.top + h * 0.22) },
        cause: { from: at("cause", "r"), to: rel(code.left + w * 0.06, code.top + h * 0.45) },
        fix: { from: at("fix", "l"), to: rel(code.left + w * 0.93, code.top + h * 0.62) },
        funds: { from: at("funds", "r"), to: rel(code.left + w * 0.3, code.top + h * 0.9) },
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(el.parentElement!.querySelector(".hm-code")!);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  const on = (at: number) => beat >= at;
  // "cur" marks the newest callout: phones show only that one.
  const cls = (at: number) => (on(at) ? (beat === at ? "on cur" : "on") : "");
  const read = Math.min(1, Math.max(0, (progress - STEPS[0]) / (STEPS[1] - STEPS[0])));

  const path = (w?: Wire) => {
    if (!w) return "";
    const dx = (w.to.x - w.from.x) * 0.5;
    return `M${w.from.x},${w.from.y} C${w.from.x + dx},${w.from.y} ${w.to.x - dx},${w.to.y} ${w.to.x},${w.to.y}`;
  };

  return (
    <>
      <div className="hs" ref={box} data-beat={beat} aria-hidden="true" style={{ "--read": read } as React.CSSProperties}>
        {/* behind the code: the program log scrolls past */}
        <div className={`hs-logs ${beat === 1 ? "on" : ""}`}>
          <div className="col">{[...LOG, ...LOG].map((l, i) => <div key={i} className={l.includes("failed") ? "f" : ""}>{l}</div>)}</div>
        </div>
        <div className={`hs-scan ${beat === 1 ? "on" : ""}`} />
        <div className="hs-flash" />
        <div className="hs-vig" />

        <svg className="hs-wires">
          {(["decode", "cause", "fix", "funds"] as const).map((k, i) => (
            <path key={k} d={path(wires[k])} className={cls([2, 3, 4, 5][i])}
              style={{ stroke: k === "cause" || k === "decode" ? "var(--fail)" : "var(--fix)" }} pathLength={1} />
          ))}
        </svg>

        <div className={`hs-call hs-decode ${cls(2)}`} data-c="decode">
          <span className="hs-k"><i>2</i>What it says</span>
          <span className="hs-chips"><b>0x1771</b>→<b>Slippage limit hit</b></span>
          <span className="hs-src">from Jupiter&apos;s own error list</span>
        </div>
        <div className={`hs-call hs-cause ${cls(3)}`} data-c="cause">
          <span className="hs-k"><i>3</i>Why it failed</span>
          <span className="hs-big">The price moved past your <span className="hs-n">0.5%<Tick show={on(6)} /></span> limit</span>
          <span className="hs-src">from the swap instruction you signed</span>
        </div>
        <div className={`hs-call hs-fix ${cls(4)}`} data-c="fix">
          <span className="hs-k"><i>4</i>The fix</span>
          <span className="hs-big">Fresh quote. Still failing? Allow <span className="hs-n">1%<Tick show={on(6)} /></span></span>
          <span className="hs-slider"><i className="old" /><i className="knob" /><span>0.5%</span><span>1%</span></span>
          <span className="hs-src">higher = may fill at a worse price</span>
        </div>
        <div className={`hs-call hs-funds ${cls(5)}`} data-c="funds">
          <span className="hs-k"><i>5</i>Your money</span>
          <span className="hs-big">Safe. Only the <span className="hs-n">0.000019 SOL<Tick show={on(6)} /></span> fee</span>
          <span className="hs-src">from balances before vs after</span>
        </div>

        <div className={`hs-stamp ${cls(6)}`}>Decoded</div>
      </div>

      <span className={`hm-sticker o hm-float s1 ${beat === 1 ? "hs-counting" : ""}`} aria-hidden="true">{count} log lines</span>
      <span className="hm-sticker d hm-float s2" style={{ animationDelay: "-1.5s" }} aria-hidden="true">read-only ✓</span>
      <span className={`hm-sticker t hm-float s3 ${on(6) ? "hs-boing" : ""}`} style={{ animationDelay: "-3s" }} aria-hidden="true">0 made-up numbers</span>
      <span className="hm-sticker hm-float s4" style={{ animationDelay: "-2s" }} aria-hidden="true">free · no wallet</span>

      <div className={`hs-hint ${beat > 0 ? "gone" : ""}`} aria-hidden="true">
        Scroll to see the autopsy <span>↓</span>
      </div>
      <div className={`hs-caption ${beat > 0 ? "on" : ""}`} aria-hidden="true">
        <span className="hs-step">
          {Array.from({ length: 6 }, (_, i) => <i key={i} className={i < beat ? "on" : ""} />)}
          <b>{Math.max(beat, 1)}/6</b>
        </span>
        <span key={beat} className="hs-say">{CAPTIONS[beat]}</span>
      </div>
      <p className="hm-sr">
        Example: a real Jupiter swap failed with error 0x1771. Rektopsy read its 127 program log lines and decoded
        0x1771 as Jupiter error 6001: slippage limit hit. The price moved past the 0.5% slippage allowed. The fix is a
        fresh quote; if it keeps failing you can allow 1%, at the risk of a worse price. Funds are safe; only the
        0.000019 SOL fee was charged.
      </p>
    </>
  );
}
