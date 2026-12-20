"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { fetchScamCheck, type ScamCheck } from "@/lib/api";

// Written to show each verdict; not real messages.
const EXAMPLES = [
  {
    label: "fake support",
    text: "Hi, I'm from Phantom support. We noticed an issue with your wallet. Please share your 12-word recovery phrase so we can fix it.",
  },
  {
    label: "fake airdrop",
    text: "Congrats! You're eligible for the JUP airdrop. Connect your wallet at https://jup1ter.ag/claim before it expires in 1 hour.",
  },
  {
    label: "normal question",
    text: "My swap on Jupiter failed with a slippage error. What slippage should I use?",
  },
];

const MAX = 5000;

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "done"; text: string; data: ScamCheck };

// `intro` (the heading and lede) sits above the form, so the side panel lines up with the heading.
export default function ScamChecker({ intro }: { intro?: React.ReactNode }) {
  const [text, setText] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });
  const controller = useRef<AbortController | null>(null);

  async function run(value: string) {
    value = value.trim();
    if (!value) {
      setState({ status: "error", message: "Paste a message or link to check." });
      return;
    }
    controller.current?.abort();
    const c = new AbortController();
    controller.current = c;
    setState({ status: "loading" });
    try {
      const data = await fetchScamCheck(value, c.signal);
      setState({ status: "done", text: value, data });
    } catch (e) {
      if ((e as Error).name !== "AbortError") setState({ status: "error", message: (e as Error).message });
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    run(text);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <div className="flex min-w-0 flex-col gap-8">
          {intro}
        <form onSubmit={onSubmit} className="flex min-w-0 flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor="msg" className="text-[15px] font-medium">
              Message, post or link
            </label>
            <span className="font-mono text-xs text-faint" aria-live="polite">
              {text.length.toLocaleString("en-US")} / {MAX.toLocaleString("en-US")}
            </span>
          </div>
          <textarea
            id="msg"
            value={text}
            maxLength={MAX}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) run(text);
            }}
            placeholder={"e.g. Hi, I'm from Phantom support. Your wallet was flagged…"}
            rows={7}
            className="min-h-[200px] resize-y rounded-2xl border-2 border-text bg-surface px-5 py-4 text-[15.5px] leading-[1.6] text-text shadow-[5px_5px_0_var(--text)] outline-none placeholder:text-faint focus:shadow-[5px_5px_0_var(--fail)]"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-[13px] text-muted">Try an example:</span>
              {EXAMPLES.map((ex) => (
                <button
                  key={ex.label}
                  type="button"
                  onClick={() => {
                    setText(ex.text);
                    run(ex.text);
                  }}
                  className="h-8 cursor-pointer rounded-full border-[1.5px] border-text bg-surface px-3 font-mono text-xs text-text hover:bg-text hover:text-bg"
                >
                  {ex.label}
                </button>
              ))}
            </div>
            <button
              type="submit"
              disabled={state.status === "loading"}
              className="h-12 cursor-pointer rounded-xl border-2 border-text bg-fail px-7 text-[15px] font-semibold text-fail-ink shadow-[4px_4px_0_var(--text)] hover:bg-fail-hover active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0_var(--text)] disabled:opacity-60"
            >
              {state.status === "loading" ? "Checking…" : "Check message"}
            </button>
          </div>
          <p className="m-0 text-[13px] text-faint">
            Tip: press <kbd className="font-mono">⌘ Enter</kbd> (or <kbd className="font-mono">Ctrl Enter</kbd>) to check.
          </p>
        </form>
        </div>
        <CheckList />
      </div>

      {state.status === "error" && (
        <p role="alert" className="m-0 text-sm text-fail-text">
          {state.message}
        </p>
      )}
      {state.status === "done" && <Result text={state.text} r={state.data} />}
    </div>
  );
}

const TONE = {
  likely_scam: { label: "Likely scam", pill: "border-fail-border bg-fail-bg text-fail-text", dot: "bg-fail" },
  suspicious: { label: "Suspicious", pill: "border-warn-border bg-warn-bg text-warn-text", dot: "bg-warn" },
  no_red_flags: { label: "No red flags", pill: "border-line bg-surface-2 text-muted", dot: "bg-muted" },
} as const;

const LINK_LABEL = {
  official: "official",
  blocklisted: "known phishing",
  lookalike: "look-alike",
  shortener: "shortened",
  unknown: "not on any list",
} as const;

function Result({ text, r }: { text: string; r: ScamCheck }) {
  const tone = TONE[r.verdict];
  const ruleFlags = r.red_flags.filter((f) => f.rule !== "model");
  // What to do: right after the verdict on phones, in the side column on wide screens.
  const todo = (
    <section className="flex flex-col gap-3.5 rounded-[18px] border border-fix-border bg-fix-bg p-6">
      <span className="eyebrow !text-fix-text">What to do</span>
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
        {r.advice.map((a) => (
          <li key={a} className="flex gap-2.5 text-[14.5px] leading-[1.55] text-fix-body">
            <span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-fix" />
            {a}
          </li>
        ))}
      </ul>
    </section>
  );
  return (
    <div className="flex flex-col gap-6 lg:flex-row" aria-live="polite">
      <div className="flex min-w-0 flex-col gap-5 lg:w-[752px] lg:shrink-0">
        <section className="flex flex-col gap-[18px] pg-card p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <span className="eyebrow">Verdict</span>
            <span className={`inline-flex h-[30px] items-center gap-2 rounded-lg border px-3 text-[13px] ${tone.pill}`}>
              <span className={`size-1.5 rounded-full ${tone.dot}`} />
              {tone.label}
            </span>
          </div>
          <h2 className="m-0 font-serif text-[32px] leading-[1.14] font-normal sm:text-[40px]">{r.headline}</h2>
          <Highlighted text={text} r={r} />
        </section>
        <div className="contents lg:hidden">{todo}</div>

        {ruleFlags.length > 0 && (
          <section className="flex flex-col gap-4 pg-card px-6 py-7 sm:px-8">
            <span className="eyebrow">Red flags · {ruleFlags.length}</span>
            <ul className="m-0 flex list-none flex-col gap-4 p-0">
              {ruleFlags.map((f) => (
                <li key={f.rule} className="flex gap-3">
                  <span
                    className={`mt-[7px] size-2 shrink-0 rounded-full ${f.severity === "high" ? "bg-fail" : "bg-warn"}`}
                    title={f.severity === "high" ? "serious" : "warning sign"}
                  />
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <span className="flex flex-wrap items-center gap-2 text-[15px] font-medium">
                      {f.title}
                      <span
                        className={`rounded-full border px-2 py-px font-mono text-[11px] font-normal ${
                          f.severity === "high" ? "border-fail-border bg-fail-bg text-fail-text" : "border-warn-border bg-warn-bg text-warn-text"
                        }`}
                      >
                        {f.severity === "high" ? "high risk" : "warning"}
                      </span>
                    </span>
                    <span className="text-sm leading-[1.55] text-muted">{f.why}</span>
                    {f.quote && (
                      <q className="border-l-2 border-fail-border pl-3 font-mono text-[12.5px] leading-[1.6] break-words text-fail-detail">
                        {f.quote}
                      </q>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-5">
        <div className="hidden lg:contents">{todo}</div>

        {r.links.length > 0 && (
          <Panel title={`Links · ${r.links.length}`}>
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {r.links.map((l) => (
                <li key={l.host} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-3">
                    <span className="truncate font-mono text-[13px]">{l.host}</span>
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-[11px] ${
                        l.status === "official"
                          ? "bg-fix-bg text-fix-text"
                          : l.status === "unknown"
                            ? "bg-surface-2 text-muted"
                            : "bg-fail-bg text-fail-text"
                      }`}
                    >
                      {LINK_LABEL[l.status]}
                    </span>
                  </div>
                  <span className="text-[13px] text-faint">{l.detail}</span>
                </li>
              ))}
            </ul>
          </Panel>
        )}

        <Panel title="Second opinion: trained model">
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-[36px] leading-none">{r.model.score_pct}%</span>
            <span className="text-[13px] text-muted">
              scam-like · flags from {r.model.threshold_pct}%
            </span>
          </div>
          {r.model.flagged && r.model.top_words.length > 0 && (
            <p className="m-0 text-[13px] leading-[1.55] text-muted">
              Words that pushed it up:{" "}
              {r.model.top_words.map((w, i) => (
                <span key={w}>
                  {i > 0 && ", "}
                  <span className="font-mono text-text-2">{w}</span>
                </span>
              ))}
            </p>
          )}
          <p className="m-0 text-xs leading-[1.55] text-faint">
            Trained on {r.model.trained_on.toLocaleString("en-US")} labeled messages. It can raise a warning but never
            decides a verdict on its own.
          </p>
        </Panel>

        <p className="m-0 text-xs leading-[1.6] text-faint">
          Links checked against {r.lists_checked.join(", ") || "no lists"}.
          {r.lists_unavailable.length > 0 && ` Couldn't load ${r.lists_unavailable.join(", ")} this time.`}
        </p>
      </div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3.5 pg-card p-6">
      <span className="eyebrow">{title}</span>
      {children}
    </section>
  );
}

// The pasted message with every flagged span marked, so the evidence is visible in place.
function Highlighted({ text, r }: { text: string; r: ScamCheck }) {
  // Find spans by their matched text: the API's offsets count characters the
  // Python way, which drifts from JavaScript's after an emoji.
  const spans: [number, number][] = [];
  const lower = text.toLowerCase();
  const mark = (needle: string) => {
    const i = needle ? lower.indexOf(needle.toLowerCase()) : -1;
    if (i >= 0) spans.push([i, i + needle.length]);
  };
  for (const f of r.red_flags) if (f.start != null) mark(f.match);
  for (const l of r.links) if (l.status !== "official" && l.status !== "unknown") mark(l.host);
  spans.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const [s, e] of spans) {
    const last = merged[merged.length - 1];
    if (last && s <= last[1]) last[1] = Math.max(last[1], e);
    else merged.push([s, e]);
  }
  const parts: ReactNode[] = [];
  let at = 0;
  merged.forEach(([s, e], i) => {
    if (s > at) parts.push(text.slice(at, s));
    parts.push(
      <mark key={i} className="rounded-[3px] bg-fail-bg px-0.5 text-fail-text">
        {text.slice(s, e)}
      </mark>,
    );
    at = e;
  });
  parts.push(text.slice(at));
  return (
    <blockquote className="m-0 rounded-xl border border-line-2 bg-bg px-[18px] py-4 text-[15px] leading-[1.65] break-words whitespace-pre-wrap text-text-2">
      {parts}
    </blockquote>
  );
}

// What the check looks for, next to the form. Each line is one of the rules in
// rektopsy/scam.py, worded as the user would recognise it.
const LOOKS_FOR = [
  "Asks for your secret phrase or private key",
  "Asks you to verify, sync or connect your wallet to claim",
  "Claims to be support or the team, or offers help you didn't ask for",
  "Says your wallet is in danger, or pushes you to hurry",
  "Free tokens or an airdrop, with a site to visit",
  "Promises guaranteed profits, or more crypto back if you send some",
  "Links that imitate a real site, hide behind a shortener, or use look-alike letters",
];

function CheckList() {
  return (
    <aside className="flex flex-col gap-4">
      <section className="pg-card flex flex-col gap-3 p-5">
        <h3 className="m-0 font-serif text-[26px] leading-none font-normal">What we look for</h3>
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {LOOKS_FOR.map((x) => (
            <li key={x} className="flex gap-2.5 text-[14px] leading-[1.5] text-text-2">
              <span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-fail" />
              {x}
            </li>
          ))}
        </ul>
        <p className="m-0 border-t border-dashed border-line pt-3 text-[13px] leading-[1.5] text-muted">
          Every link is also checked against MetaMask&rsquo;s, Phantom&rsquo;s and ScamSniffer&rsquo;s phishing lists,
          about 458,000 domains.
        </p>
      </section>
      <section className="theme-dark flex flex-col gap-2 rounded-2xl border border-line bg-bg p-5 text-text">
        <h3 className="m-0 font-serif text-[22px] leading-none font-normal">Good to know</h3>
        <p className="m-0 text-[13.5px] leading-[1.55] text-text-2">
          We never call a message &ldquo;safe&rdquo;: the best answer is &ldquo;no red flags&rdquo;. Scammers change their
          words, so when in doubt, don&rsquo;t click and don&rsquo;t sign. The verdict comes from fixed rules, not a
          chatbot.
        </p>
      </section>
    </aside>
  );
}
