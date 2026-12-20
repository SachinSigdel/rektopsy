"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type React from "react";

// The autopsy of a real failed transaction (eval case12: a SOL transfer with too little SOL
// in the wallet), told on top of the hero. At rest (beat 0) the hero is the plain design;
// the story adds callouts around the giant "0x1" and then clears away. Every value is
// from that tx (signature 2LwJPE79…qfUUmxXA, `autopsy(sig)`):
//   47 log lines                        tx block of the API response
//   0x1 = not enough SOL                logs[45] "Transfer: insufficient lamports 7361293, need 10000000"
//   needed 0.01 SOL, had 0.007361293    same log line (lamports / 1e9)
//   add 0.002638707 SOL                 fixes.py: shortfall = need - have
//   0.001004999 SOL fee                 meta.fee (1004999 lamports)

const LOG = [
  "term9Y…kN3 invoke [1]", "log: Instruction: ValidateNonce", "term9Y…kN3 consumed 6296 of 300000 compute units",
  "log: Instruction: Route", "6EF8rr…F6P invoke [2]", "log: Instruction: SellV2", "pfeeUx…VZ invoke [3]",
  "log: Instruction: TransferChecked", "6EF8rr…F6P consumed 83309 of 261320 compute units",
  "term9Y…kN3 consumed 124833 of 293704 compute units", "System Program invoke [1]",
  "Transfer: insufficient lamports 7361293, need 10000000", "System Program failed: custom program error: 0x1",
];

const LOG_LINES = 47;
// Had / needed, for the bar in the fix card: 7361293 / 10000000 lamports.
const HAD_PCT = 73.61293;

// Scroll-driven: the hero is pinned inside a tall .hm-pin block, and how far you have
// scrolled through it (0..1) picks the beat. Scrolling back up plays it backwards.
// beat: 0 rest · 1 read · 2 decode · 3 cause · 4 fix · 5 funds · 6 check
const STEPS = [0.04, 0.22, 0.38, 0.52, 0.66, 0.8]; // progress where beats 1..6 start

// What each beat means, in plain words (the caption under the button).
const CAPTIONS = [
  "",
  "A transaction failed. We read all 47 lines of its log, straight from Solana.",
  "It ends in error 0x1. The line above it says why: not enough SOL.",
  "It had to send 0.01 SOL. The wallet only had 0.007361293 SOL.",
  "The fix: add the missing 0.002638707 SOL, then send it again.",
  "Your money is safe: nothing moved. Only the 0.001004999 SOL network fee was charged.",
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
          <span className="hs-chips"><b>0x1</b>→<b>Not enough SOL</b></span>
          <span className="hs-src">from Solana&apos;s own log line</span>
        </div>
        <div className={`hs-call hs-cause ${cls(3)}`} data-c="cause">
          <span className="hs-k"><i>3</i>Why it failed</span>
          <span className="hs-big">Needed <span className="hs-n">0.01 SOL<Tick show={on(6)} /></span><br />Had <span className="hs-n">0.007361293 SOL<Tick show={on(6)} /></span></span>
          <span className="hs-src">from the log: &ldquo;insufficient lamports&rdquo;</span>
        </div>
        <div className={`hs-call hs-fix ${cls(4)}`} data-c="fix">
          <span className="hs-k"><i>4</i>The fix</span>
          <span className="hs-big">Add <span className="hs-n">0.002638707 SOL<Tick show={on(6)} /></span>, then resend</span>
          <span className="hs-bar"><i className="have" style={{ width: `${HAD_PCT}%` }} /><i className="gap" /><span>had</span><span>missing</span></span>
          <span className="hs-src">missing = needed − had</span>
        </div>
        <div className={`hs-call hs-funds ${cls(5)}`} data-c="funds">
          <span className="hs-k"><i>5</i>Your money</span>
          <span className="hs-big">Safe. Only the <span className="hs-n">0.001004999 SOL<Tick show={on(6)} /></span> fee</span>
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
        Example: a real Solana transaction failed with error 0x1. Rektopsy read its 47 log lines: the transfer needed
        0.01 SOL but the wallet had 0.007361293 SOL. The fix is to add the missing 0.002638707 SOL and send it again.
        Funds are safe; only the 0.001004999 SOL fee was charged.
      </p>
    </>
  );
}
