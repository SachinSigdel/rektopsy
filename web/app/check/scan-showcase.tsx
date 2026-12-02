"use client";

import { useEffect, useState, type CSSProperties } from "react";

// The illustration beside the checker: three example messages, each "scanned"
// in turn. The flags are the scam check's real output for these exact texts
// (rektopsy.scam.check_message, 2026-12-02), trimmed to the first three.

type Seg = { t: string; hit?: boolean };
type Example = { from: string; handle: string; segs: Seg[]; flags: [string, "high" | "medium"][] };

const EXAMPLES: Example[] = [
  {
    from: "Phantom Support",
    handle: "Discord DM",
    segs: [
      { t: "Hi, I'm from Phantom support.", hit: true },
      { t: " " },
      { t: "Your wallet was flagged.", hit: true },
      { t: " Validate it at " },
      { t: "phantom-verify.app", hit: true },
      { t: " and " },
      { t: "enter your recovery phrase", hit: true },
      { t: " to keep access." },
    ],
    flags: [
      ["Asks for your secret phrase or private key", "high"],
      ["Link imitates a real site", "high"],
      ["Claims to be support, staff or the team", "medium"],
    ],
  },
  {
    from: "SOL Giveaway",
    handle: "Telegram",
    segs: [{ t: "Send 1 SOL to this address and get 2 SOL back.", hit: true }, { t: " Only for the next 30 minutes!" }],
    flags: [["Send crypto to get more back", "high"]],
  },
  {
    from: "Jupiter",
    handle: "X reply",
    segs: [
      { t: "Congrats! " },
      { t: "You're eligible for the JUP airdrop.", hit: true },
      { t: " " },
      { t: "Connect your wallet at https://jup1ter.ag/claim before it expires", hit: true },
      { t: " in 1 hour." },
    ],
    flags: [
      ["Connect or sign to claim something", "high"],
      ["Link imitates a real site", "high"],
      ["Offers free tokens or rewards", "medium"],
    ],
  },
];

const CYCLE_MS = 7000;
const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

export default function ScanShowcase() {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (!document.hidden) setI((n) => (n + 1) % EXAMPLES.length);
    }, CYCLE_MS);
    return () => clearInterval(id);
  }, []);

  const ex = EXAMPLES[i];
  let hits = 0;

  return (
    <figure className="m-0 flex flex-col gap-3" aria-label="Examples of messages the scam check flags">
      {/* key remounts the card so its CSS animations replay for each example */}
      <div key={i} className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 shadow-[0_30px_80px_-40px_rgba(232,112,58,0.22)]">
        <div className="fade-in flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-full border border-line bg-surface-2 font-serif text-lg text-text-2">
            {ex.from[0]}
          </span>
          <div className="flex flex-col">
            <span className="text-sm text-text">{ex.from}</span>
            <span className="font-mono text-[11px] text-faint">{ex.handle}</span>
          </div>
          <span
            className="rise-in ml-auto inline-flex h-6 items-center gap-2 rounded-lg border border-fail-border bg-fail-bg px-2.5 text-xs text-fail-text"
            style={d(1900)}
          >
            <span className="size-1.5 rounded-full bg-fail" />
            Likely scam
          </span>
        </div>

        <p className="relative m-0 overflow-hidden rounded-xl rounded-tl-sm border border-line-2 bg-bg px-4 py-3 text-[15px] leading-[1.7] text-text-2">
          <span
            className="scan-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-[linear-gradient(90deg,transparent,color-mix(in_srgb,var(--fail)_16%,transparent),transparent)]"
            style={d(300)}
          />
          {ex.segs.map((s, j) =>
            s.hit ? (
              <mark key={j} className="mark-in rounded-[3px] bg-transparent px-0.5 text-inherit" style={d(800 + hits++ * 280)}>
                {s.t}
              </mark>
            ) : (
              <span key={j}>{s.t}</span>
            ),
          )}
        </p>

        <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
          {ex.flags.map(([title, sev], j) => (
            <li key={title} className="rise-in flex items-center gap-2.5 text-sm" style={d(2100 + j * 200)}>
              <span className={`size-2 shrink-0 rounded-full ${sev === "high" ? "bg-fail" : "border border-fail"}`} />
              <span className="text-text">{title}</span>
              <span className="ml-auto font-mono text-[11px] text-faint">{sev}</span>
            </li>
          ))}
        </ul>
      </div>

      <figcaption className="flex items-center gap-3 px-1 text-xs text-faint">
        <span className="flex gap-1.5" aria-hidden="true">
          {EXAMPLES.map((_, j) => (
            <span key={j} className={`h-1 w-5 rounded-full transition-colors ${j === i ? "bg-fail" : "bg-line"}`} />
          ))}
        </span>
        Real results for three example messages.
      </figcaption>
    </figure>
  );
}
