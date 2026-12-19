"use client";

import { useEffect, useRef, useState } from "react";

// The six-act story on the home page, told with the reference transaction (real user,
// Jupiter slippage at 0.5%). Every value is from that transaction or our pipeline:
//   pay 0.394045339 SOL / receive 2.956296 / minimum 2.941514   instructions[3] + brief.fix.values
//   0x1771 = 6001 = SlippageToleranceExceeded                     Jupiter's on-chain IDL
//   instruction 9 of 10, 127 log lines, 9 programs, slot           tx block of the API response
//   slippage_bps 50 -> 100 (0.5% -> 1%)                            fixes.py rule
//   fee 19000 lamports = 0.000019 SOL                              meta.fee
// The proof rows marked "data ·" are transaction data, not log lines, and say so.
const SIG = "36V9G2WgBdWsZNdgsb1V2U4jJ9xGfNC5ehv9YeKrGnvhXjKNTgcBoJian5VtRNFBHYegjhbRWtQ1eBwmqXJEgrcg";

const LOG: (string | { k: "pf" | "px" | "pm"; text: string })[] = [
  "ComputeBudget111…111 invoke [1]", "ComputeBudget111…111 success", "ComputeBudget111…111 invoke [1]",
  "ComputeBudget111…111 success", "ATokenGPvb…8knL invoke [1]", "log: CreateIdempotent",
  "Tokenkeg…VQ5DA invoke [2]", "log: Instruction: GetAccountDataSize",
  "Tokenkeg…VQ5DA consumed 1569 of 1391550 compute units", "Tokenkeg…VQ5DA success",
  "11111111111111111111111111111111 invoke [1]", "11111111111111111111111111111111 success",
  "Tokenkeg…VQ5DA invoke [1]", "log: Instruction: SyncNative", "Tokenkeg…VQ5DA success",
  "JUP6Lk…aV4 invoke [1]", "log: Instruction: Route", "CAMMCz…WqK invoke [2]", "log: Instruction: SwapV2",
  "data: QMbN6CYIceI1d6HNjQFHox3/eFKD0tjTug4+grDy85wSa75TFpAmPFI171x2L16+",
  "Tokenz…uEb invoke [3]", "log: Instruction: TransferChecked",
  "Tokenz…uEb consumed 3710 of 1160055 compute units", "CAMMCz…WqK consumed 53956 of 1208034 compute units",
  "JUP6Lk…aV4 consumed 106 of 1152041 compute units",
  { k: "px", text: "data · instructions[8] → slippage_bps 50" },
  "JUP6Lk…aV4 consumed 184312 of 1335362 compute units",
  { k: "pf", text: "JUP6Lk…aV4 failed: custom program error: 0x1771" },
  { k: "pm", text: "data · meta.fee 19000 lamports · balances unchanged" },
];

const ACTS = ["Swap fails", "Paste it", "Read the chain", "Decode", "Answer", "Check every number"];
const STATE = ["on", "ok", "x", "skip", "go", "hl", "sending", "press", "lit", "fixlit", "dim", "shake", "done", "proof"];
const ROW_H = 24;

class Aborted extends Error {}

function Check({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="var(--fix)" strokeWidth="2.5" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export default function HomeStory() {
  const root = useRef<HTMLDivElement>(null);
  const ctl = useRef<{ paused: boolean; hidden: boolean; restart: (from: number) => void }>({
    paused: false, hidden: false, restart: () => {},
  });
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = root.current!;
    const $ = (k: string) => el.querySelector<HTMLElement>(`[data-k="${k}"]`)!;
    const all = (sel: string) => Array.from(el.querySelectorAll<HTMLElement>(sel));
    const on = (k: string, c = "on") => $(k).classList.add(c);
    const stage = $("stage");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const c = ctl.current;
    let gen = 0;

    // Waits that stop counting while paused or scrolled off screen, and bail out on restart.
    const wait = async (ms: number, g: number) => {
      let left = ms;
      while (left > 0) {
        await new Promise((r) => setTimeout(r, 40));
        if (g !== gen) throw new Aborted();
        if (!c.paused && !c.hidden) left -= 40;
      }
    };

    const act = (i: number, dur: number) =>
      all(".hm-act").forEach((a, k) => {
        a.classList.toggle("done", k < i);
        a.classList.toggle("on", k === i);
        a.style.setProperty("--dur", `${dur}ms`);
      });
    const layer = (side: string, k: string) =>
      all(`.hm-${side} .hm-layer`).forEach((l) => l.classList.toggle("on", l.dataset.k === `${k}-layer`));

    const logEnd = () => {
      const lg = $("logs");
      return Math.max(0, LOG.length * ROW_H - lg.parentElement!.clientHeight + 56);
    };

    // A dashed line from a proof row to its claim, with a dot running along it.
    const wire = (from: string, to: string, color: string, animate = true) => {
      const st = stage.getBoundingClientRect(), a = $(from).getBoundingClientRect(), b = $(to).getBoundingClientRect();
      const x1 = a.right - st.left + 8, y1 = a.top + a.height / 2 - st.top;
      const x2 = b.left - st.left - 14, y2 = b.top + Math.min(b.height / 2, 30) - st.top;
      const ns = "http://www.w3.org/2000/svg";
      const p = document.createElementNS(ns, "path"), dot = document.createElementNS(ns, "circle");
      p.setAttribute("d", `M${x1},${y1} C${x1 + 70},${y1} ${x2 - 70},${y2} ${x2},${y2}`);
      p.style.stroke = color;
      dot.setAttribute("r", "4");
      dot.style.fill = color;
      dot.setAttribute("cx", String(x2));
      dot.setAttribute("cy", String(y2));
      $("wires").append(p, dot);
      if (!animate) { p.style.strokeDasharray = "6 5"; return; }
      const L = p.getTotalLength();
      p.style.strokeDasharray = `${L}`;
      p.style.strokeDashoffset = `${L}`;
      requestAnimationFrame(() => {
        p.style.transition = "stroke-dashoffset .9s ease";
        p.style.strokeDashoffset = "0";
        const t0 = performance.now();
        const step = (t: number) => {
          const k = Math.min((t - t0) / 900, 1), pt = p.getPointAtLength(L * k);
          dot.setAttribute("cx", String(pt.x));
          dot.setAttribute("cy", String(pt.y));
          if (k < 1) requestAnimationFrame(step);
          else p.style.strokeDasharray = "6 5";
        };
        requestAnimationFrame(step);
      });
    };

    // A value lifts out of its proof row and lands in the claim.
    const fly = (text: string, from: string, to: string) => {
      const st = stage.getBoundingClientRect(), a = $(from).getBoundingClientRect(), b = $(to).getBoundingClientRect();
      const f = document.createElement("div");
      f.className = "hm-fly";
      f.textContent = text;
      f.setAttribute("aria-hidden", "true");
      stage.appendChild(f);
      f.style.left = `${a.left - st.left + 40}px`;
      f.style.top = `${a.top - st.top}px`;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        f.style.transform = `translate(${b.left - a.left - 40}px,${b.top - a.top}px)`;
      }));
      setTimeout(() => { f.style.opacity = "0"; setTimeout(() => f.remove(), 300); }, 950);
    };

    const rewire = () => {
      $("wires").replaceChildren();
      wire("pf", "c1", "var(--fail)", false);
      wire("px", "c2", "var(--fix)", false);
      wire("pm", "c3", "var(--fix)", false);
    };

    const reset = () => {
      $("wires").replaceChildren();
      all(".hm-fly").forEach((f) => f.remove());
      all("*").forEach((n) => {
        if (n.classList.contains("hm-layer") || n.classList.contains("hm-act")) return;
        n.classList.remove(...STATE);
      });
      all(".hm-act").forEach((a) => a.classList.remove("on", "done"));
      const lg = $("logs");
      lg.style.transition = "none";
      lg.style.transform = "translateY(0)";
      $("go").textContent = "Swap";
      $("sigt").textContent = "";
      $("lc").textContent = "0";
      $("pc").textContent = "0";
      $("t2n").textContent = "0 lines";
      layer("left", "wallet");
      layer("right", "");
    };

    // End state of every act before `to`, without animation (jumping to an act, reduced motion).
    const settle = (to: number) => {
      $("go").textContent = "Sending…";
      on("go", "sending");
      on("toast");
      if (to >= 1) layer("right", "paste");
      if (to >= 2) {
        layer("left", "log");
        layer("right", "read");
        $("logs").style.transform = `translateY(${-logEnd()}px)`;
        $("lc").textContent = "127";
        $("pc").textContent = "9";
        $("t2n").textContent = "127 lines";
        ["t1", "t2", "t3"].forEach((t) => { on(t); on(t, "ok"); });
        all(".hm-strip i").forEach((s, i) => s.classList.add(i < 8 ? "ok" : i === 8 ? "x" : "skip"));
        all(".hm-logs div").forEach((d) => d.classList.add("dim"));
        $("pf").classList.remove("dim");
        on("pf", "lit");
      }
      if (to >= 4) { ["t4", "d1", "a1", "d2", "a2", "d3", "dsrc"].forEach((k) => on(k)); on("t4", "ok"); }
      if (to >= 5) {
        layer("right", "ans");
        ["c1", "c2", "c3"].forEach((k) => on(k));
        on("sl", "go");
        ["px", "pm"].forEach((k) => { $(k).classList.remove("dim"); on(k, "fixlit"); });
        requestAnimationFrame(rewire);
      }
    };

    const acts: ((g: number) => Promise<void>)[] = [
      async (g) => {
        act(0, 3400);
        layer("left", "wallet");
        await wait(900, g);
        $("go").textContent = "Sending…";
        on("go", "sending");
        await wait(1300, g);
        on("toast");
        on("flash");
        on("wallet", "shake");
        await wait(1200, g);
      },
      async (g) => {
        act(1, 3000);
        layer("right", "paste");
        await wait(400, g);
        for (let i = 0; i < SIG.length; i += 4) {
          $("sigt").textContent = SIG.slice(0, i + 4).slice(-34);
          await wait(28, g);
        }
        await wait(350, g);
        on("run", "press");
        await wait(180, g);
        $("run").classList.remove("press");
        await wait(300, g);
      },
      async (g) => {
        act(2, 4200);
        layer("left", "log");
        layer("right", "read");
        on("t1");
        await wait(400, g);
        on("t1", "ok");
        on("t2");
        on("scan");
        const lg = $("logs");
        lg.style.transition = "transform 2.4s cubic-bezier(.4,0,.2,1)";
        lg.style.transform = `translateY(${-logEnd()}px)`;
        const strip = all(".hm-strip i");
        for (let t = 0; t <= 2400; t += 80) {
          const k = t / 2400;
          $("lc").textContent = String(Math.round(127 * k));
          $("pc").textContent = String(Math.round(9 * k));
          $("t2n").textContent = `${Math.round(127 * k)} lines`;
          strip.forEach((s, i) => { if (i < Math.min(Math.floor(k * 10), 8)) s.classList.add("ok"); });
          await wait(80, g);
        }
        $("scan").classList.remove("on");
        on("t2", "ok");
        on("t3");
        strip[8].classList.add("x");
        strip[9].classList.add("skip");
        all(".hm-logs div").forEach((d) => d.classList.add("dim"));
        $("pf").classList.remove("dim");
        on("pf", "lit");
        await wait(700, g);
        on("t3", "ok");
        await wait(500, g);
      },
      async (g) => {
        act(3, 3000);
        on("t4");
        on("d1");
        await wait(650, g);
        on("a1");
        on("d2");
        await wait(650, g);
        on("a2");
        on("d3");
        await wait(450, g);
        on("dsrc");
        on("t4", "ok");
        await wait(1200, g);
      },
      async (g) => {
        act(4, 5600);
        layer("right", "ans");
        await wait(500, g);
        on("c1");
        wire("pf", "c1", "var(--fail)");
        await wait(1300, g);
        $("px").classList.remove("dim");
        on("px", "fixlit");
        on("c2");
        fly("slippage_bps 50 = 0.5%", "px", "n1");
        await wait(900, g);
        wire("px", "c2", "var(--fix)");
        on("sl", "go");
        await wait(1400, g);
        $("pm").classList.remove("dim");
        on("pm", "fixlit");
        on("c3");
        fly("19000 lamports = 0.000019 SOL", "pm", "n3");
        await wait(900, g);
        wire("pm", "c3", "var(--fix)");
        await wait(600, g);
      },
      async (g) => {
        act(5, 3200);
        for (const n of ["n1", "n2", "n3"]) { on(n, "ok"); await wait(450, g); }
        on("badge");
        await wait(300, g);
        on("stamp");
        await wait(600, g);
        on("tag");
        await wait(2200, g);
      },
    ];

    const finished = () => {
      settle(5);
      ["n1", "n2", "n3"].forEach((n) => on(n, "ok"));
      ["badge", "stamp", "tag"].forEach((k) => on(k));
      all(".hm-act").forEach((a) => a.classList.add("done"));
    };

    // Plays from `from`, holds the finished answer for 3 s, then loops back to act 1.
    const play = async (from: number) => {
      const g = ++gen;
      try {
        for (;;) {
          reset();
          if (from > 0) settle(from);
          for (let i = from; i < acts.length; i++) await acts[i](g);
          all(".hm-act").forEach((a) => { a.classList.remove("on"); a.classList.add("done"); });
          await wait(3000, g);
          from = 0;
        }
      } catch (e) {
        if (!(e instanceof Aborted)) throw e;
      }
    };

    c.restart = (from: number) => {
      if (reduce) return;
      void play(from);
    };

    // Hover (or focus) a claim: its proof row lights up.
    const pairs: [string, string][] = [["c1", "pf"], ["c2", "px"], ["c3", "pm"]];
    const offs = pairs.flatMap(([cl, pr]) => {
      const enter = () => { $(cl).classList.add("hl"); $(pr).classList.add("proof"); };
      const leave = () => { $(cl).classList.remove("hl"); $(pr).classList.remove("proof"); };
      $(cl).addEventListener("mouseenter", enter);
      $(cl).addEventListener("mouseleave", leave);
      return [() => $(cl).removeEventListener("mouseenter", enter), () => $(cl).removeEventListener("mouseleave", leave)];
    });

    const onResize = () => { if ($("c1").classList.contains("on")) rewire(); };
    addEventListener("resize", onResize);

    // Pause while off screen.
    const io = new IntersectionObserver(([e]) => { c.hidden = !e.isIntersecting; }, { threshold: 0.15 });
    io.observe(stage);

    if (reduce) { reset(); finished(); } else void play(0);

    return () => {
      gen++;
      io.disconnect();
      removeEventListener("resize", onResize);
      offs.forEach((f) => f());
    };
  }, []);

  const togglePause = () => {
    const c = ctl.current;
    c.paused = !c.paused;
    setPaused(c.paused);
    // Freeze (or release) the current act's progress bar.
    root.current?.querySelectorAll<HTMLElement>(".hm-act.on .t i").forEach((i) => {
      if (c.paused) { const w = getComputedStyle(i).width; i.style.transition = "none"; i.style.width = w; }
      else { i.style.transition = ""; i.style.width = ""; }
    });
  };

  return (
    <section className="hm-story" ref={root} aria-labelledby="hm-story-title">
      <h2 id="hm-story-title" className="hm-sr">How an autopsy works</h2>
      <p className="hm-sr">
        A real Jupiter swap failed with custom program error 0x1771. Rektopsy fetched the transaction from Solana
        mainnet, walked its 127 program log lines, found that instruction 9 of 10 failed, and decoded 0x1771 as error
        6001, SlippageToleranceExceeded, from Jupiter&apos;s on-chain IDL. The answer: the price moved further than
        the 0.5% slippage allowed; the fix is to raise slippage to 1%; funds are safe, only the 0.000019 SOL fee was
        charged. Every number in the answer was found in the chain data.
      </p>

      <div className="hm-acts" role="group" aria-label="Story steps">
        {ACTS.map((name, i) => (
          <button key={name} type="button" className="hm-act" onClick={() => ctl.current.restart(i)}
            aria-label={`Jump to step ${i + 1}: ${name}`}>
            <div className="t"><i /></div>
            <b>{i + 1}</b>
            <span className="name">{name}</span>
          </button>
        ))}
      </div>
      <div className="hm-ctrl">
        <button type="button" onClick={togglePause} aria-pressed={paused}>{paused ? "Play" : "Pause"}</button>
        <button type="button" onClick={() => ctl.current.restart(0)}>Replay</button>
      </div>

      <div className="hm-stage" data-k="stage" aria-hidden="true">
        <div className="hm-pane hm-left">
          <div className="hm-flash" data-k="flash" />
          <div className="hm-layer on" data-k="wallet-layer">
            <div className="hm-phead"><span>jup.ag/swap</span><span>slippage 0.5%</span></div>
            <div className="hm-wallet" data-k="wallet">
              <div className="row"><div><small>You pay</small><span className="v">0.394045339</span></div><span className="u">SOL</span></div>
              <div className="row"><div><small>You receive (quoted)</small><span className="v">2.956296</span></div><span className="u">GRND…aET2</span></div>
              <div className="meta"><span>minimum received</span><span>2.941514</span></div>
              <div className="hm-swapbtn" data-k="go">Swap</div>
              <div className="hm-toast" data-k="toast">Transaction failed<span className="hm-mono">custom program error: 0x1771</span></div>
            </div>
          </div>
          <div className="hm-layer" data-k="log-layer">
            <div className="hm-phead"><span>What the chain gives you</span><span>slot 451,355,941</span></div>
            <div className="hm-scan" data-k="scan" />
            <div className="hm-logwin">
              <div className="hm-logs" data-k="logs">
                {LOG.map((l, i) => (typeof l === "string" ? <div key={i}>{l}</div> : <div key={i} data-k={l.k}>{l.text}</div>))}
              </div>
            </div>
            <div className="hm-logfoot"><span>lines<b data-k="lc">0</b>/ 127</span><span>programs<b data-k="pc">0</b></span></div>
          </div>
        </div>

        <div className="hm-pane hm-right">
          <div className="hm-layer" data-k="paste-layer">
            <div className="hm-paste">
              <div className="hm-label">rektopsy</div>
              <div className="hm-serif" style={{ fontSize: 44 }}>Paste the signature.</div>
              <div style={{ display: "flex", gap: 12 }}>
                <div className="hm-field"><span data-k="sigt" /><span className="hm-caret" /></div>
                <div className="hm-fakebtn" data-k="run">Run autopsy</div>
              </div>
            </div>
          </div>
          <div className="hm-layer" data-k="read-layer">
            <div className="hm-read">
              <div className="hm-label">Reading</div>
              <div className="hm-task" data-k="t1"><span className="ic" />Fetched from Solana mainnet</div>
              <div className="hm-task" data-k="t2"><span className="ic" />Walked the program log<span className="n" data-k="t2n">0 lines</span></div>
              <div className="hm-task" data-k="t3"><span className="ic" />Found the failing step<span className="n">instruction 9 of 10</span></div>
              <div className="hm-strip">{Array.from({ length: 10 }, (_, i) => <i key={i} />)}</div>
              <div className="hm-strip-l"><span>1</span><span>Jupiter v6 ↑ 9</span><span>10</span></div>
              <div className="hm-task" data-k="t4" style={{ marginTop: 6 }}><span className="ic" />Decoded the error</div>
              <div className="hm-decode">
                <span className="hm-tok" data-k="d1">0x1771</span><span className="hm-ar" data-k="a1">→</span>
                <span className="hm-tok" data-k="d2">6001</span><span className="hm-ar" data-k="a2">→</span>
                <span className="hm-tok last" data-k="d3">SlippageToleranceExceeded</span>
              </div>
              <div className="hm-decode" style={{ marginTop: 0, minHeight: 0 }}>
                <span className="hm-src" data-k="dsrc">looked up in Jupiter&apos;s on-chain IDL</span>
              </div>
            </div>
          </div>
          <div className="hm-layer" data-k="ans-layer">
            <div className="hm-ans">
              <div className="hm-claim" data-k="c1">
                <div className="hm-label">Cause of death</div>
                <h3 className="hm-serif">The price moved further than you allowed</h3>
              </div>
              <div className="hm-claim hm-fixbox" data-k="c2">
                <div className="hm-label">The fix</div>
                Raise slippage <span className="hm-num" data-k="n1">0.5%<span className="tick">✓</span></span> →{" "}
                <span className="hm-num" data-k="n2">1%<span className="tick">✓</span></span>
                <div className="hm-slider" data-k="sl">
                  <div className="track" /><div className="fill" /><div className="old" /><div className="knob" />
                  <span className="tk" style={{ left: 0, transform: "none" }}>0%</span>
                  <span className="tk" style={{ left: "16.6%" }}>0.5%</span>
                  <span className="tk" style={{ left: "33.3%" }}>1%</span>
                  <span className="tk" style={{ right: 0, left: "auto", transform: "none" }}>3%</span>
                </div>
              </div>
              <div className="hm-claim hm-safe" data-k="c3">
                <Check />
                Funds safe · only the <span className="hm-num" data-k="n3">0.000019 SOL<span className="tick">✓</span></span> fee
              </div>
              <div className="hm-badge" data-k="badge">
                <Check size={16} />
                <span><b>3 of 3</b> numbers found in the chain data · <b>0</b> made up</span>
              </div>
            </div>
          </div>
        </div>

        <svg className="hm-wires" data-k="wires" />
        <div className="hm-stamp" data-k="stamp">FUNDS SAFE</div>
        <div className="hm-tag" data-k="tag"><b>Case 36V9G2…rgcg</b>slot 451,355,941<br />cause: slippage · 6001<br />fix: 0.5% → 1%</div>
      </div>
      <div className="hm-under"><span>↑ hover a claim to see its proof</span><span>The AI writes the sentences. Never the numbers.</span></div>
    </section>
  );
}
