"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type React from "react";

// The scam check's hero story, told as you scroll (same mechanics as the home hero):
// how a fake airdrop gets you, then how the check catches it. The flags, their wording
// and the advice are the scam check's real output for this exact message
// (rektopsy.scam.check_message: likely_scam, 5 flags, 2 high). No numbers are invented.
const MESSAGE = {
  a: "Congrats! ",
  free: "You're eligible for the JUP airdrop.",
  b: " ",
  claim: "Connect your wallet at https://jup1ter.ag/claim before it expires",
  c: " in 1 hour.",
};

const CAPTIONS = [
  "",
  "A reply arrives: a JUP airdrop, a link, and a one-hour deadline.",
  "Click it, and a copy of Jupiter asks you to connect and sign. That signature hands over your tokens.",
  "Paste it into Rektopsy instead. We read the words and check every link.",
  "5 red flags, 2 of them high-risk. Each one quotes the exact words that gave it away.",
  "Verdict: likely scam. No chatbot decides this: fixed rules, public phishing lists and a small trained model.",
  "What to do: don't open the link. Type the real address yourself: jup.ag.",
];
// beat: 0 rest · 1 message · 2 trap · 3 scan · 4 flags · 5 verdict · 6 what to do
const STEPS = [0.04, 0.2, 0.36, 0.5, 0.66, 0.8];

type Pt = { x: number; y: number };
type Wire = { from: Pt; to: Pt };

export default function ScamStory() {
  const box = useRef<HTMLDivElement>(null);
  const [beat, setBeat] = useState(0);
  const [wires, setWires] = useState<Record<string, Wire>>({});
  const last = useRef(0);

  useEffect(() => {
    const pin = box.current!.closest<HTMLElement>(".hm-pin")!;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = pin.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      setBeat(STEPS.filter((s) => p >= s).length);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);

  // Drama on the hero itself: glitch while the trap springs, red flash, thuds, the strike.
  useEffect(() => {
    const hero = box.current!.parentElement!;
    hero.classList.toggle("hs-reading", beat === 2);
    hero.classList.toggle("hs-open", beat >= 3);
    hero.classList.toggle("ss-struck", beat >= 5);
    hero.classList.toggle("ss-fixed", beat >= 6);
    const kick = (c: string) => { hero.classList.remove(c); void hero.offsetWidth; hero.classList.add(c); };
    if (beat > last.current) {
      if (beat === 2) kick("hs-flash-on");
      if (beat >= 4) kick("hs-thud");
    }
    last.current = beat;
  }, [beat]);

  // (Phones show one card per step: the scanned message again at 3, only the first flag at 4.)
  // Leader lines from each flag to what it flags: the "1" in the giant link, or the
  // quoted words in the message bubble.
  useLayoutEffect(() => {
    const el = box.current!;
    const measure = () => {
      const base = el.getBoundingClientRect();
      const one = el.parentElement!.querySelector(".ss-one")!.getBoundingClientRect();
      const lay = (k: string) => el.querySelector<HTMLElement>(`[data-c="${k}"]`)!;
      const edge = (k: string, side: "l" | "r") => {
        const c = lay(k);
        return { x: side === "l" ? c.offsetLeft : c.offsetLeft + c.offsetWidth, y: c.offsetTop + Math.min(c.offsetHeight / 2, 40) };
      };
      const bubble = lay("msg");
      const mark = el.querySelector<HTMLElement>(".ss-claim")!;
      const markPt = { x: bubble.offsetLeft + mark.offsetLeft + mark.offsetWidth * 0.8, y: bubble.offsetTop + mark.offsetTop + 10 };
      setWires({
        look: { from: edge("look", "l"), to: { x: one.left - base.left + one.width / 2, y: one.top - base.top + one.height * 0.2 } },
        connect: { from: edge("connect", "l"), to: markPt },
        hurry: { from: edge("hurry", "r"), to: { x: markPt.x, y: markPt.y + 22 } },
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const on = (at: number) => beat >= at;
  const cls = (at: number, until = 99) => (beat >= at && beat < until ? (beat === at ? "on cur" : "on") : "");
  const path = (w?: Wire) => {
    if (!w) return "";
    const dx = (w.to.x - w.from.x) * 0.5;
    return `M${w.from.x},${w.from.y} C${w.from.x + dx},${w.from.y} ${w.to.x - dx},${w.to.y} ${w.to.x},${w.to.y}`;
  };

  return (
    <>
      <div className="hs" ref={box} data-beat={beat} aria-hidden="true">
        <div className="hs-flash" />
        <div className="hs-vig" />

        <svg className="hs-wires">
          {(["look", "connect", "hurry"] as const).map((k) => (
            <path key={k} d={path(wires[k])} className={cls(4)} style={{ stroke: "var(--fail)" }} pathLength={1} />
          ))}
        </svg>

        {/* 1: the message */}
        <div className={`hs-call ss-msg ${cls(1)} ${on(3) ? "scanned" : ""} ${beat === 3 ? "cur" : ""}`} data-c="msg">
          <span className="hs-k"><i>1</i>A reply on X, from &ldquo;Jupiter&rdquo;</span>
          <span className="ss-text">
            {MESSAGE.a}<mark>{MESSAGE.free}</mark>{MESSAGE.b}<mark className="ss-claim">{MESSAGE.claim}</mark>{MESSAGE.c}
          </span>
          <span className="ss-scan" />
        </div>

        {/* 2: the trap, if you click */}
        <div className={`hs-call ss-trap ${cls(2, 3)}`} data-c="trap">
          <span className="hs-k"><i>2</i>If you click</span>
          <span className="ss-url">jup1ter.ag/claim</span>
          <span className="ss-site">Claim your JUP</span>
          <span className="ss-btn">Connect wallet</span>
          <span className="ss-sign"><b>Signature request</b>Approve to claim<span className="ss-approve">Approve</span></span>
          <span className="ss-drain">→ your tokens are sent away</span>
        </div>

        {/* 4: the flags */}
        <div className={`hs-call ss-flag ss-look ${cls(4)}`} data-c="look">
          <span className="ss-sev high">high</span>
          <span className="hs-k"><i>4</i>Red flag</span>
          <span className="hs-big">Link imitates a real site</span>
          <span className="hs-src">&ldquo;jup1ter&rdquo; is spelled to look like &ldquo;jupiter&rdquo;. The real site is jup.ag.</span>
        </div>
        <div className={`hs-call ss-flag ss-connect ${cls(4)}`} data-c="connect">
          <span className="ss-sev high">high</span>
          <span className="hs-k"><i>4</i>Red flag</span>
          <span className="hs-big">Connect or sign to claim something</span>
          <span className="hs-src">The signature hands over your tokens.</span>
        </div>
        <div className={`hs-call ss-flag ss-hurry ${cls(4)}`} data-c="hurry">
          <span className="ss-sev">medium</span>
          <span className="hs-k"><i>4</i>Red flag</span>
          <span className="hs-big">Pushes you to hurry</span>
          <span className="hs-src">Real offers don&apos;t vanish in an hour.</span>
        </div>

        <div className={`hs-stamp ss-stamp ${cls(5)}`}>Likely scam</div>
        <div className={`ss-real ${cls(6)}`}>jup.ag <span>✓ the real site</span></div>
      </div>

      <span className="hm-sticker o hm-float s1" aria-hidden="true">~458k phishing domains</span>
      <span className="hm-sticker d hm-float s2" style={{ animationDelay: "-1.5s" }} aria-hidden="true">no chatbot ✓</span>
      <span className="hm-sticker t hm-float s3" style={{ animationDelay: "-3s" }} aria-hidden="true">never says &ldquo;safe&rdquo;</span>
      <span className="hm-sticker hm-float s4" style={{ animationDelay: "-2s" }} aria-hidden="true">free · nothing stored</span>

      <div className={`hs-hint ${beat > 0 ? "gone" : ""}`} aria-hidden="true">
        Scroll to see the trap <span>↓</span>
      </div>
      <div className={`hs-caption ${beat > 0 ? "on" : ""}`} aria-hidden="true">
        <span className="hs-step">
          {Array.from({ length: 6 }, (_, i) => <i key={i} className={i < beat ? "on" : ""} />)}
          <b>{Math.max(beat, 1)}/6</b>
        </span>
        <span key={beat} className="hs-say">{CAPTIONS[beat]}</span>
      </div>
      <p className="hm-sr">
        Example: a reply says you are eligible for a JUP airdrop and asks you to connect your wallet at jup1ter.ag
        within an hour. Clicking leads to a copy of Jupiter that asks you to sign, and the signature hands over your
        tokens. Rektopsy&apos;s scam check finds 5 red flags, 2 high-risk: the link imitates jup.ag, it asks you to
        connect or sign to claim something, and it pushes you to hurry. Verdict: likely scam. What to do: don&apos;t
        open the link; type the real address yourself: jup.ag.
      </p>
    </>
  );
}
