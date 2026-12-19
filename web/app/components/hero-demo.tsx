"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

// Hero window, after the app window on code.visualstudio.com: it plays the story of
// one real failed swap. A wallet sends it, it fails with a bare error code, the
// signature is pasted into Rektopsy, and the report assembles. It loops, holding
// the report for a while; the report is also what renders without JS and with
// reduced motion (no loop then).
//
// Every value is from the reference transaction 36V9G2…rgcg:
//   pay 0.394045339 SOL      instructions[3] (SOL wrapped for the swap: 394045339 lamports)
//   receive 2.956296         brief.fix.values.quoted_out_raw 2956296, mint GRND…aET2 (6 decimals)
//   minimum 2.941514         brief.fix.values.minimum_out_raw 2941514
//   slippage 0.5% → 1%       brief.fix.values (instructions[8].data, Jupiter IDL)
//   0x1771 / 6001            tx.logs[126], meta.err
//   127 log lines            tx.logs (0-126, not truncated)
//   fee 0.000019 SOL         meta.fee

const SIG = "36V9G2WgBdWsZNdgsb1V2U4jJ9xGfNC5ehv9YeKrGnvhXjKNTgcBoJian5VtRNFBHYegjhbRWtQ1eBwmqXJEgrcg";
const STEP_BARS = [..."oooooooofn"]; // ok x8, failed, not run

// Story beats and how long each is held (ms). The last one stays.
const BEATS = ["swap", "sending", "failed", "copied", "pasted", "running", "report"] as const;
const HOLD = [1500, 1000, 1500, 1000, 1100, 1700];
const FINAL = BEATS.length - 1;
const REPORT_HOLD = 7000; // ms on the finished report before the loop restarts

const CAPTIONS = [
  "A swap is sent",
  "A swap is sent",
  "It fails with a bare error code",
  "Copy the signature",
  "Paste it into Rektopsy",
  "Read from the chain",
  "The autopsy",
];

function Check() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--fix)" strokeWidth="1.75"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

// Scenes are stacked in one grid cell, so the window keeps the report's height throughout.
function Scene({ on, children }: { on: boolean; children: React.ReactNode }) {
  return (
    <div className="demo-scene min-w-0 [grid-area:1/1]" data-on={on} aria-hidden={!on}>
      {children}
    </div>
  );
}

function SwapScene({ beat }: { beat: number }) {
  const sending = beat === 1;
  const failed = beat >= 2;
  return (
    <div className="flex h-full flex-col justify-center gap-4 p-6">
      <div className="mx-auto flex w-full max-w-[380px] flex-col gap-2">
        <div className="flex items-center justify-between px-1 pb-1 text-sm">
          <span className="font-medium">Swap</span>
          <span className="rounded-md border border-line px-2 py-0.5 font-mono text-xs text-muted">Slippage 0.5%</span>
        </div>
        <div className="flex flex-col gap-1 rounded-xl border border-line-2 bg-bg px-4 py-3">
          <span className="text-xs text-faint">You pay</span>
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-mono text-lg tabular-nums">0.394045339</span>
            <span className="font-mono text-sm text-muted">SOL</span>
          </div>
        </div>
        <div className="flex flex-col gap-1 rounded-xl border border-line-2 bg-bg px-4 py-3">
          <span className="text-xs text-faint">You receive (quoted)</span>
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-mono text-lg tabular-nums">2.956296</span>
            <span className="font-mono text-sm text-muted">GRND…aET2</span>
          </div>
        </div>
        <div className="flex justify-between px-1 font-mono text-xs text-faint tabular-nums">
          <span>Minimum received</span>
          <span>2.941514</span>
        </div>
        <div
          className={`mt-1 flex h-11 items-center justify-center rounded-xl text-sm font-medium transition-colors duration-300 ${
            failed ? "bg-surface-2 text-faint" : sending ? "bg-fail-hover text-fail-ink" : "bg-fail text-fail-ink"
          }`}
        >
          {sending ? "Sending…" : "Swap"}
        </div>
      </div>

      <div className={`demo-pop mx-auto w-full max-w-[380px] ${failed ? "" : "invisible"}`} data-on={failed}>
        <div className="flex flex-col gap-2 rounded-xl border border-fail-border bg-fail-bg p-4">
          <span className="text-sm font-medium text-fail-text">Transaction failed</span>
          <span className="font-mono text-xs leading-5 break-all text-fail-detail">custom program error: 0x1771</span>
          <div className="flex items-center justify-between gap-3 border-t border-fail-border pt-2 font-mono text-xs">
            <span className="text-fail-detail">36V9G2…rgcg</span>
            <span className={beat >= 3 ? "text-fix-text" : "text-fail-text"}>{beat >= 3 ? "Copied ✓" : "Copy"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function RunScene({ beat }: { beat: number }) {
  const running = beat >= 5;
  const lines = ["Fetched the transaction from mainnet", "Walked 127 program log lines", "Looked up 0x1771 = 6001 in Jupiter's IDL"];
  return (
    <div className="flex h-full flex-col justify-center gap-5 p-6">
      <div className="flex flex-col gap-2">
        <span className="eyebrow">Transaction signature</span>
        <div className="flex gap-2">
          <div className="flex h-11 min-w-0 flex-1 items-center overflow-hidden rounded-xl border border-line bg-bg px-3 font-mono text-xs text-text-2">
            <span className="truncate">{SIG}</span>
          </div>
          <div
            className={`flex h-11 shrink-0 items-center rounded-xl px-4 text-sm font-medium text-fail-ink transition-colors duration-300 ${
              running ? "bg-fail-hover" : "bg-fail"
            }`}
          >
            {running ? "Reading…" : "Run autopsy"}
          </div>
        </div>
      </div>
      <ul className="m-0 flex min-h-[84px] list-none flex-col gap-2 p-0 font-mono text-xs text-muted">
        {running &&
          lines.map((l, i) => (
            <li key={l} className="rise-in flex items-center gap-2" style={{ "--d": `${i * 420}ms` } as React.CSSProperties}>
              <Check />
              {l}
            </li>
          ))}
      </ul>
    </div>
  );
}

function ReportScene({ play }: { play: boolean }) {
  return (
    <div className={`flex flex-col gap-6 p-6 ${play ? "assemble" : ""}`}>
      <span className="font-mono text-xs text-faint tabular-nums" style={{ "--i": 0 } as React.CSSProperties}>
        Case 36V9G2…rgcg · 28 Sep 2026 · slot 451,355,941
      </span>
      <div className="flex flex-col gap-2" style={{ "--i": 0 } as React.CSSProperties}>
        <span className="eyebrow">Cause of death</span>
        <p className="m-0 font-serif text-[28px] leading-[1.15]">The price moved further than you allowed</p>
        <p className="m-0 text-sm leading-5 text-muted">
          Jupiter stopped the swap: slippage tolerance exceeded. You allowed 0.5%.
        </p>
      </div>

      <div className="flex flex-col gap-2" style={{ "--i": 1 } as React.CSSProperties}>
        <div className="flex gap-1" aria-hidden="true">
          {STEP_BARS.map((s, i) => (
            <span
              key={i}
              style={{ "--i": i } as React.CSSProperties}
              className={`h-1.5 flex-1 rounded-sm ${
                s === "o"
                  ? `${play ? "step-bar" : ""} bg-line`
                  : s === "f"
                    ? `${play ? "step-bar-fail" : ""} bg-fail`
                    : "border border-dashed border-line"
              }`}
            />
          ))}
        </div>
        <span className="font-mono text-xs text-faint tabular-nums">
          Instruction 9 of 10 failed · Jupiter Aggregator v6 · error 6001
        </span>
      </div>

      <div className="flex flex-col gap-2 rounded-xl border border-fix-border bg-fix-bg p-4" style={{ "--i": 7 } as React.CSSProperties}>
        <span className="eyebrow !text-fix-text">The fix</span>
        <p className="m-0 text-sm leading-5 text-fix-body">
          Get a fresh quote. If it keeps failing, raise slippage from 0.5% to 1%
        </p>
        <span className="font-mono text-xs text-fix-muted tabular-nums">50 → 100 bps · suggested, not simulated</span>
      </div>

      <div className="flex items-center gap-2 text-sm text-text-2" style={{ "--i": 9 } as React.CSSProperties}>
        <Check />
        Funds safe. Only the 0.000019 SOL network fee was charged
      </div>
    </div>
  );
}

export default function HeroDemo({ host }: { host: string }) {
  const [beat, setBeat] = useState(FINAL);
  const [run, setRun] = useState(0); // bumped each loop
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timers: number[] = [];
    const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    // Reduced motion: stay on the finished report, no loop.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      later(0, () => setReady(true));
    } else {
      later(0, () => {
        setBeat(0);
        setReady(true);
      });
      let at = 0;
      HOLD.forEach((ms, i) => {
        at += ms;
        later(at, () => setBeat(i + 1));
      });
      // Hold the finished report, then play the story again.
      later(at + REPORT_HOLD, () => setRun((r) => r + 1));
    }
    return () => timers.forEach(clearTimeout);
  }, [run]);

  const inApp = beat >= 4;

  return (
    <div className="flex flex-col gap-3">
      <div className="hero-demo flex flex-col overflow-hidden rounded-2xl border border-line bg-surface" data-ready={ready || undefined}>
        {/* Title bar: window dots and the "address" of the current scene. */}
        <div className="relative flex h-11 items-center border-b border-line-2 px-4">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-line" />
            <span className="size-2.5 rounded-full bg-line" />
            <span className="size-2.5 rounded-full bg-line" />
          </div>
          <span className="absolute left-1/2 -translate-x-1/2 rounded-md border border-line-2 bg-bg px-3 py-1 font-mono text-xs whitespace-nowrap text-muted">
            {inApp ? (beat === FINAL ? `${host}/report` : host) : "your wallet"}
          </span>
        </div>

        <div className="demo-body grid grid-cols-[minmax(0,1fr)]">
          <Scene on={beat <= 3}>
            <SwapScene beat={beat} />
          </Scene>
          <Scene on={beat === 4 || beat === 5}>
            <RunScene beat={beat} />
          </Scene>
          <Scene on={beat === FINAL}>
            <ReportScene key={run} play={beat === FINAL && ready} />
          </Scene>
        </div>

        {/* Status bar: where we are in the story, then the way into the real report. */}
        <div className="flex h-11 items-center justify-between gap-4 border-t border-line-2 px-4 text-xs">
          <span className="flex min-w-0 items-center gap-2 font-mono text-faint">
            <span className="flex gap-1" aria-hidden="true">
              {[0, 2, 4, 6].map((b) => (
                <span
                  key={b}
                  className={`h-1 w-4 rounded-full transition-colors duration-300 ${
                    beat >= b ? "bg-muted" : "bg-line"
                  }`}
                />
              ))}
            </span>
            <span className="truncate" aria-live="polite">
              {CAPTIONS[beat]}
            </span>
          </span>
          {beat === FINAL ? (
            <Link href={`/report?sig=${SIG}`} className="shrink-0 text-sm no-underline">
              Open the full report &rarr;
            </Link>
          ) : (
            <span className="shrink-0 font-mono text-faint">36V9G2…rgcg</span>
          )}
        </div>
      </div>
    </div>
  );
}
