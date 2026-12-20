"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ApiError, fetchAutopsy, type Autopsy, type Step } from "@/lib/api";
import { condenseLog, displayValues, shortId, timeAgo } from "@/lib/format";
import { cardFacts, HEADLINES } from "@/lib/share";
import { SiteHeader, SoonButton, SiteFooter } from "../components/brand";

type Result = { sig: string } & ({ status: "error"; message: string; code: number } | { status: "done"; data: Autopsy });
type State = { status: "loading" } | Result;

export default function Report() {
  const sig = (useSearchParams().get("sig") ?? "").trim();
  const [result, setResult] = useState<Result | null>(null);
  // A result for a different signature means this one is still loading.
  const state: State = result && result.sig === sig ? result : { status: "loading" };

  useEffect(() => {
    if (!sig) return;
    const controller = new AbortController();
    fetchAutopsy(sig, controller.signal)
      .then((data) => setResult({ sig, status: "done", data }))
      .catch((e: Error) => {
        if (e.name !== "AbortError") setResult({ sig, status: "error", message: e.message, code: e instanceof ApiError ? e.status : 0 });
      });
    return () => controller.abort();
  }, [sig]);

  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader>
        <Link href="/check" className="hidden text-sm !text-muted no-underline hover:!text-text md:inline">
          Scam check
        </Link>
        <Link href="/docs" className="hidden text-sm !text-muted no-underline hover:!text-text md:inline">
          Docs
        </Link>
        {state.status === "done" && <ShareButton />}
        <Link
          href="/"
          className="flex h-9 items-center rounded-[10px] border border-line bg-surface-2 px-3 text-[13px] !text-text no-underline sm:h-11 sm:px-5 sm:text-sm"
        >
          New autopsy
        </Link>
      </SiteHeader>

      {!sig ? (
        <Notice>
          No signature given. <Link href="/">Run an autopsy</Link> first.
        </Notice>
      ) : state.status === "loading" ? (
        <Loading sig={sig} />
      ) : state.status === "error" ? (
        <ErrorNotice message={state.message} code={state.code} />
      ) : (
        <ReportBody r={state.data} />
      )}
      <SiteFooter />
    </div>
  );
}

function Notice({ children, alert = false }: { children: ReactNode; alert?: boolean }) {
  return (
    <p
      role={alert ? "alert" : undefined}
      className={`mx-4 mt-10 max-w-[848px] sm:mx-auto sm:w-[calc(100%-4rem)] rounded-xl border px-5 py-4 text-sm leading-relaxed ${
        alert ? "border-fail-border bg-fail-bg text-fail-text" : "border-line bg-surface text-muted"
      }`}
    >
      {children}
    </p>
  );
}

// One honest loading line: the API answers in a single request, so there are no real
// stages to show. The timer says it's alive; the note explains a slow first request.
function Loading({ sig }: { sig: string }) {
  const [secs, setSecs] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setSecs((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div role="status" className="mx-4 mt-10 max-w-[848px] sm:mx-auto sm:w-[calc(100%-4rem)] rounded-xl border border-line bg-surface px-5 py-4 text-sm leading-relaxed">
      <span className="font-mono text-xs break-all text-faint">{sig}</span>
      <p className="m-0 mt-2 flex items-center gap-2.5 text-text">
        <span className="size-2 animate-pulse rounded-full bg-warn" aria-hidden="true" />
        Reading the transaction from Solana and decoding it… <span className="font-mono text-muted">{secs}s</span>
      </p>
      {secs >= 8 && (
        <p className="m-0 mt-2 text-muted">
          This usually takes a few seconds. If our server was asleep, the first request can take up to a minute.
        </p>
      )}
    </div>
  );
}

// What went wrong with the request itself (not the transaction), by the API's status code.
function ErrorNotice({ message, code }: { message: string; code: number }) {
  const [title, hint] =
    code === 400
      ? ["That doesn't look like a transaction signature.", "A signature is 86 to 88 letters and numbers. Copy it from your wallet's activity or an explorer."]
      : code === 429
        ? ["Too many requests right now.", "Wait a minute and try again."]
        : code === 503
          ? ["Rektopsy is busy.", "Try again in a moment."]
          : code === 502
            ? ["We couldn't read this from Solana.", "The public Solana network service didn't answer properly. Try again shortly."]
            : code === 0
              ? ["We can't reach the Rektopsy server.", "Check your connection, or try again in a minute."]
              : ["Something went wrong.", ""];
  return (
    <div role="alert" className="mx-4 mt-10 max-w-[848px] sm:mx-auto sm:w-[calc(100%-4rem)] rounded-xl border border-fail-border bg-fail-bg px-5 py-4 text-sm leading-relaxed text-fail-text">
      <p className="m-0 font-medium">{title}</p>
      {hint && <p className="m-0 mt-1">{hint}</p>}
      <p className="m-0 mt-2 font-mono text-xs opacity-80">{message}</p>
      <p className="m-0 mt-3 flex gap-4">
        {code !== 400 && <button type="button" onClick={() => location.reload()} className="cursor-pointer border-0 bg-transparent p-0 text-sm text-fail-text underline underline-offset-4">
          Try again
        </button>}
        <Link href="/#analyze">Try another signature</Link>
      </p>
    </div>
  );
}

function ShareButton() {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          window.prompt("Copy this link:", window.location.href);
        }
      }}
      className="h-9 cursor-pointer rounded-[10px] border border-line bg-transparent px-3 text-[13px] text-muted hover:text-text sm:h-11 sm:px-[18px] sm:text-sm"
    >
      {copied ? "Link copied" : (
        <>
          Share<span className="hidden sm:inline"> report</span>
        </>
      )}
    </button>
  );
}

function ReportBody({ r }: { r: Autopsy }) {
  const cat = r.category;
  const steps = r.tx?.steps ?? [];
  const values = Object.entries(r.brief.fix?.values ?? {}).filter(([, v]) => v !== null && v !== "");

  return (
    <>
      <div className="mx-auto flex w-full max-w-[880px] flex-wrap items-center gap-x-4 gap-y-2 px-4 pt-7 sm:px-8">
        <StatusPill category={cat} />
        <span className="max-w-full font-mono text-[13px] break-all text-muted">{r.signature}</span>
        <CopyButton text={r.signature} label="Copy signature" />
        {r.tx && (
          <span className="text-[13px] text-faint">
            slot {r.tx.slot.toLocaleString("en-US")}
            {r.tx.block_time != null && (
              <span title={new Date(r.tx.block_time * 1000).toISOString()}> · {timeAgo(r.tx.block_time)}</span>
            )}
          </span>
        )}
        <a
          href={`https://explorer.solana.com/tx/${r.signature}`}
          target="_blank"
          rel="noreferrer"
          className="text-[13px] !text-faint underline decoration-line underline-offset-4 hover:!text-text"
        >
          Solana Explorer ↗
        </a>
      </div>

      <div className="mx-auto flex w-full max-w-[880px] flex-col gap-5 px-4 pt-5 pb-10 sm:px-8">
        <Overview r={r} />

        <Card label="What happened?">
          <h2 className="m-0 font-serif text-[32px] leading-[1.14] font-normal sm:text-[40px]">
            {HEADLINES[cat] ?? HEADLINES.other}
          </h2>
          <p className="m-0 text-base leading-[1.65] text-text-2">{outcome(r)}</p>
        </Card>

        {cat !== "succeeded" && <Why r={r} />}
        {cat !== "succeeded" && r.fix && <FixCard r={r} />}
        <Funds r={r} />

        {steps.length > 0 && (
          <Card label={cat === "succeeded" ? "Step by step: what it did" : "Step by step: where it went wrong"}>
            <p className="m-0 -mt-1 text-[13px] text-muted">
              Each <Term tip="One action inside a transaction, run by one program. A transaction runs them in order and stops at the first failure.">instruction</Term>{" "}
              in the order it ran, read from the transaction itself.
            </p>
            <ol className="m-0 flex list-none flex-col p-0">
              {steps.map((st, i) => (
                <StepRow key={st.index} step={st} last={i === steps.length - 1} detail={st.status === "failed" ? values : []} />
              ))}
            </ol>
          </Card>
        )}

        <TechDetails r={r} />
        {r.tx && <SharePanel r={r} />}
      </div>
    </>
  );
}

function Card({ label, children, tone }: { label: string; children: ReactNode; tone?: "fix" }) {
  return (
    <section
      className={`flex flex-col gap-[16px] rounded-[18px] border px-6 py-7 sm:px-8 ${
        tone === "fix" ? "border-fix-border bg-fix-bg" : "border-line bg-surface"
      }`}
    >
      <span className={`eyebrow ${tone === "fix" ? "!text-fix-text" : ""}`}>{label}</span>
      {children}
    </section>
  );
}

// A word with a plain-English explanation on hover or focus (and for screen readers).
function Term({ tip, children }: { tip: string; children: ReactNode }) {
  return (
    <span className="term" tabIndex={0} data-tip={tip}>
      {children}
      <span className="sr-only"> ({tip})</span>
    </span>
  );
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label={label}
      title={copied ? "Copied" : label}
      onClick={async () => {
        await navigator.clipboard.writeText(text).catch(() => {});
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }}
      className="inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-transparent px-2.5 text-xs text-muted hover:text-text"
    >
      {copied ? <Check size={13} /> : (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
          strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="9" y="9" width="11" height="11" rx="2" />
          <path d="M5 15V5a2 2 0 0 1 2-2h10" />
        </svg>
      )}
      {copied ? "Copied" : label.replace(/^Copy /, "Copy ")}
    </button>
  );
}

// The program the transaction was mostly about: the failing one, else the first that isn't
// a compute-budget / token-account housekeeping step.
function mainProgram(r: Autopsy): string | null {
  const c = r.brief.cause ?? {};
  if (c.failing_program_name || c.failing_program) return c.failing_program_name ?? shortId(c.failing_program ?? "");
  const housekeeping = /Compute Budget|Associated Token Account|SPL Token|System Program/;
  const st = (r.tx?.steps ?? []).find((x) => x.program_name && !housekeeping.test(x.program_name)) ?? r.tx?.steps[0];
  return st ? (st.program_name ?? shortId(st.program)) : null;
}

// What kind of transaction, only where the data shows it: slippage errors only happen in swaps.
function txType(r: Autopsy): string | null {
  if (r.category === "slippage") return "Swap";
  const steps = r.tx?.steps ?? [];
  if (steps.length && steps.every((x) => /SOL transferred|Compute budget set/.test(x.label))) return "SOL transfer";
  return null;
}

// The outcome in one sentence, from the step statuses (never guessed).
function outcome(r: Autopsy): string {
  const steps = r.tx?.steps ?? [];
  const ix = r.tx?.failed_instruction;
  if (r.category === "pending") return "Solana has seen it but hasn't finished processing it, so the result isn't known yet.";
  if (r.category === "never_landed") return "Solana has no record of it, so it was never processed and none of its steps ran.";
  if (r.category === "succeeded") return `All ${steps.length} of its steps ran, in order.`;
  if (ix == null) return "It failed before or while running its steps.";
  const skipped = steps.filter((x) => x.status === "not_run").length;
  const who = steps[ix]?.program_name ?? shortId(steps[ix]?.program);
  return `It stopped at step ${ix + 1} of ${steps.length}${who ? ` (${who})` : ""}${
    skipped ? `; the ${skipped === 1 ? "step" : `${skipped} steps`} after it never ran` : ""
  }. A failed transaction is cancelled as a whole.`;
}

function Overview({ r }: { r: Autopsy }) {
  const type = txType(r);
  const program = mainProgram(r);
  const fee = r.brief.funds.fee_sol;
  const rows: [ReactNode, ReactNode][] = [["Status", <StatusPill key="s" category={r.category} />]];
  if (type) rows.push(["Type", type]);
  if (program) rows.push([<Term key="p" tip="The on-chain app that ran this step, like Jupiter for swaps.">Program</Term>, program]);
  rows.push([
    <Term key="f" tip="What Solana charges to process a transaction. It's paid even if the transaction fails.">Network fee</Term>,
    r.tx ? (fee ? `${fee} SOL` : "unknown") : r.category === "pending" ? "not known yet" : "none",
  ]);
  return (
    <Card label="Overview">
      <dl className="m-0 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
        {rows.map(([k, v], i) => (
          <div key={i} className="flex items-center justify-between gap-4 border-b border-line-2 pb-2.5 text-sm">
            <dt className="text-muted">{k}</dt>
            <dd className="m-0 text-right font-mono">{v}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

const RESOLVED: Record<string, string> = {
  "program log": "the program's own log message",
  runtime: "Solana itself",
  "on-chain IDL": "the program's own published error list",
  "local map": "our table of known errors, not the program's own list",
};

function Confidence({ r }: { r: Autopsy }) {
  const c = r.brief.cause ?? {};
  let tone: "fix" | "warn" = "warn";
  let label = "";
  let why = "";
  if (r.category === "never_landed") {
    label = "Cause not provable";
    why = "With no record on chain there's nothing to read, so we can't prove why. Usually the blockhash expired or the wallet couldn't pay the fee.";
  } else if (r.category === "pending") {
    label = "Not final";
    why = "It hasn't finished processing, so there's no result to explain yet.";
  } else if (c.confidence === "confirmed") {
    tone = "fix";
    label = "Confirmed cause";
    why = `The error's meaning comes from ${RESOLVED[c.resolved_by ?? ""] ?? "the transaction itself"}.`;
  } else if (c.confidence === "probable") {
    label = "Probable cause";
    why = `We matched the error code using ${RESOLVED["local map"]}.`;
  } else {
    label = "Unknown error";
    why = "The program didn't say what this code means, and it isn't in any public list we can check. We won't guess.";
  }
  return (
    <div className={`flex flex-col gap-1 rounded-xl border px-4 py-3 text-[13.5px] ${
      tone === "fix" ? "border-fix-border bg-fix-bg text-fix-body" : "border-warn-border bg-warn-bg text-text"
    }`}>
      <span className={`font-medium ${tone === "fix" ? "text-fix-text" : "text-warn-text"}`}>{label}</span>
      <span>{why}</span>
    </div>
  );
}

function Why({ r }: { r: Autopsy }) {
  const c = r.brief.cause ?? {};
  const logs = r.tx?.logs ?? [];
  const line = r.tx?.failure_log != null ? logs[r.tx.failure_log] : null;
  const chips = [
    c.error_name,
    c.custom_code != null ? `error 0x${c.custom_code.toString(16)}` : null,
    r.tx?.failed_instruction != null ? `step ${r.tx.failed_instruction + 1}` : null,
  ].filter(Boolean) as string[];
  return (
    <Card label="Why did it happen?">
      <p className="m-0 text-base leading-[1.65] text-text">{r.cause}</p>
      <Confidence r={r} />
      {line && (
        <figure className="m-0 flex flex-col gap-1.5">
          <figcaption className="text-xs text-muted">The line in the transaction&apos;s log where it failed:</figcaption>
          <code className="block rounded-lg border border-line-2 bg-bg px-3 py-2 font-mono text-xs break-all text-fail-text">
            {condenseLog(line)}
          </code>
        </figure>
      )}
      {chips.length > 0 && (
        <div className="flex flex-wrap gap-2.5">
          {chips.map((x) => (
            <span key={x} className="inline-flex h-7 items-center rounded-[7px] bg-surface-2 px-[11px] font-mono text-xs text-muted">{x}</span>
          ))}
        </div>
      )}
    </Card>
  );
}

function Funds({ r }: { r: Autopsy }) {
  const f = r.brief.funds;
  const cat = r.category;
  type Row = [string, string, "fix" | "fail" | "warn" | "muted"];
  const rows: Row[] = [];
  if (cat === "succeeded") rows.push(["Did it go through?", "Yes", "fix"]);
  else if (cat === "pending") rows.push(["Did it go through?", "Not known yet", "warn"]);
  else if (cat === "never_landed") rows.push(["Did it go through?", "No, it was never processed", "fail"]);
  else rows.push(["Did it go through?", "No", "fail"]);

  if (cat === "succeeded") rows.push(["Did money move?", "Yes, as the transaction intended", "muted"]);
  else if (cat === "pending") rows.push(["Did money move?", "Not known until it's final", "warn"]);
  else if (cat === "never_landed") rows.push(["Did money move?", "No", "fix"]);
  else if (f.safe === true) rows.push(["Did money move?", "No. Balances before and after match, apart from the fee", "fix"]);
  else rows.push(["Did money move?", "Some balances changed. Check the evidence in Technical details", "warn"]);

  if (r.tx) rows.push(["Network fee", f.fee_sol ? `${f.fee_sol} SOL was charged` : "charged; amount not available", "muted"]);
  else if (cat === "pending") rows.push(["Network fee", "Not known yet", "warn"]);
  else rows.push(["Network fee", "None was charged", "fix"]);

  const color = { fix: "text-fix-text", fail: "text-fail-text", warn: "text-warn-text", muted: "text-text" };
  return (
    <Card label="What happened to my funds?">
      <dl className="m-0 flex flex-col gap-3">
        {rows.map(([k, v, t]) => (
          <div key={k} className="flex flex-col gap-0.5 border-b border-line-2 pb-2.5 text-sm sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
            <dt className="text-muted">{k}</dt>
            <dd className={`m-0 sm:text-right ${color[t]}`}>{v}</dd>
          </div>
        ))}
      </dl>
      <p className="m-0 text-[13px] leading-[1.55] text-muted">
        {r.funds}
        {r.tx ? " Checked from the balances before and after the transaction." : ""}
      </p>
    </Card>
  );
}

function TechDetails({ r }: { r: Autopsy }) {
  const c = r.brief.cause ?? {};
  const t = r.tx;
  const rows: [string, string][] = [];
  if (c.custom_code != null) rows.push(["Error code", `0x${c.custom_code.toString(16)} (${c.custom_code})`]);
  if (c.error_name) rows.push(["Error name", c.error_name]);
  if (c.failing_program) rows.push(["Program ID", c.failing_program]);
  if (c.called_by_program_name) rows.push(["Called by", c.called_by_program_name]);
  if (t?.failed_instruction != null) rows.push(["Instruction index", `${t.failed_instruction} (step ${t.failed_instruction + 1})`]);
  if (t?.compute_consumed != null)
    rows.push(["Compute units used", t.compute_limit ? `${t.compute_consumed.toLocaleString("en-US")} of ${t.compute_limit.toLocaleString("en-US")}` : t.compute_consumed.toLocaleString("en-US")]);
  if (t) rows.push(["Programs touched", String(t.programs_touched)], ["Slot", String(t.slot)]);
  if (c.resolved_by) rows.push(["Error resolved from", c.resolved_by]);
  rows.push(["Category", r.category], ["Explanation written by", r.meta.mode === "llm" ? "AI, from the extracted facts (numbers checked)" : "fixed template"]);

  const details = [
    `Signature: ${r.signature}`,
    `Status: ${r.category}`,
    ...rows.map(([k, v]) => `${k}: ${v}`),
    t?.failure_log != null ? `Failing log line: ${t.logs[t.failure_log]}` : "",
    `Cause: ${r.cause}`,
  ].filter(Boolean).join("\n");

  return (
    <details className="group rounded-[18px] border border-line bg-surface">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 sm:px-8">
        <span>
          <span className="eyebrow">Technical details</span>
          <span className="ml-3 text-[13px] text-muted">error code, program ID, raw log, evidence</span>
        </span>
        <span className="text-muted transition-transform group-open:rotate-180" aria-hidden="true">▾</span>
      </summary>
      <div className="flex flex-col gap-5 border-t border-line px-6 pt-5 pb-7 sm:px-8">
        <div className="flex justify-end">
          <CopyButton text={details} label="Copy error details" />
        </div>
        <dl className="m-0 grid grid-cols-1 gap-x-8 gap-y-2.5">
          {rows.map(([k, v]) => (
            <div key={k} className="flex flex-col gap-0.5 text-sm sm:flex-row sm:justify-between sm:gap-6">
              <dt className="shrink-0 text-muted">{k}</dt>
              <dd className="m-0 font-mono text-[12.5px] break-all sm:text-right">{v}</dd>
            </div>
          ))}
        </dl>
        <RawLog r={r} />
      </div>
    </details>
  );
}

// The share card: the same image X/Discord show for this link, plus ways to post it.
function SharePanel({ r }: { r: Autopsy }) {
  const [copied, setCopied] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const facts = cardFacts(r);
  const image = `/api/og?sig=${r.signature}`;
  const pageUrl = typeof window === "undefined" ? "" : `${window.location.origin}/report?sig=${r.signature}`;
  const intent = `https://twitter.com/intent/tweet?text=${encodeURIComponent(facts.tweet)}&url=${encodeURIComponent(pageUrl)}`;
  const btn =
    "flex h-10 items-center justify-center gap-2 rounded-[10px] px-4 text-[13.5px] no-underline transition-colors";

  return (
    <section className="flex flex-col gap-4 rounded-[18px] border border-line bg-surface p-6">
      <div className="flex items-center justify-between">
        <span className="eyebrow">Share card</span>
        <span className="text-xs text-faint">shows up when you post the link</span>
      </div>
      <div className="relative aspect-[1200/630] overflow-hidden rounded-xl border border-line-2 bg-bg">
        {!loaded && <div className="absolute inset-0 animate-pulse bg-surface-2" />}
        {/* eslint-disable-next-line @next/next/no-img-element -- generated PNG, not a static asset */}
        <img
          src={image}
          alt={`Rektopsy card: ${facts.headline} ${facts.fix ? `Fix: ${facts.fix}.` : ""}`}
          onLoad={() => setLoaded(true)}
          className={`block size-full object-cover transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
        />
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <a href={intent} target="_blank" rel="noreferrer" className={`${btn} bg-fail font-medium !text-fail-ink hover:bg-fail-hover`}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M18.9 2H22l-6.8 7.8L23 22h-6.2l-4.9-6.4L6.3 22H3.2l7.3-8.3L1 2h6.4l4.4 5.8zm-1.1 18.1h1.7L6.3 3.8H4.5z" />
          </svg>
          Post on X
        </a>
        <a href={image} download={`rektopsy-${r.signature.slice(0, 8)}.png`} className={`${btn} border border-line !text-text hover:border-muted`}>
          Download image
        </a>
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(pageUrl).catch(() => {});
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          }}
          className={`${btn} cursor-pointer border border-line bg-transparent text-text hover:border-muted`}
        >
          {copied ? "Link copied" : "Copy link"}
        </button>
      </div>
    </section>
  );
}

function StatusPill({ category }: { category: string }) {
  const [text, tone] =
    category === "succeeded"
      ? ["Succeeded", "fix"]
      : category === "pending"
        ? ["Pending", "warn"]
        : category === "never_landed"
          ? ["Never landed", "muted"]
          : category === "unknown_custom"
            ? ["Failed · unknown error", "fail"]
            : ["Failed", "fail"];
  const cls = {
    fix: ["border-fix-border bg-fix-bg text-fix-text", "bg-fix"],
    fail: ["border-fail-border bg-fail-bg text-fail-text", "bg-fail"],
    warn: ["border-warn-border bg-warn-bg text-warn-text", "bg-warn"],
    muted: ["border-line bg-surface-2 text-muted", "bg-muted"],
  }[tone]!;
  return (
    <span className={`inline-flex h-[30px] items-center gap-2 rounded-lg border px-3 font-sans text-[13px] ${cls[0]}`}>
      <span className={`size-1.5 rounded-full ${cls[1]}`} />
      {text}
    </span>
  );
}

function Check({ color = "var(--fix)", size = 15 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function Cross() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--fail)" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

// The retry button's label, from values Python computed. Wallet retry isn't built yet.
function retryLabel(r: Autopsy): string | null {
  const v = r.brief.fix?.values ?? {};
  switch (r.category) {
    case "slippage":
      return "Retry with a fresh quote";
    case "compute_budget":
      return v.new_cu_limit != null ? `Retry with ${Number(v.new_cu_limit).toLocaleString("en-US")} compute units` : "Retry";
    case "insufficient_funds":
      return "Retry after topping up";
    case "never_landed":
      return "Retry";
    default:
      return null;
  }
}

function FixCard({ r }: { r: Autopsy }) {
  const retry = retryLabel(r);
  const risk = r.brief.fix?.risk;
  return (
    <Card label="How can I fix it?" tone="fix">
      <p className="m-0 text-base leading-[1.65] text-fix-body">{r.fix}</p>
      {risk && !/worse price/i.test(r.fix) && (
        <p className="m-0 rounded-xl border border-warn-border bg-warn-bg px-4 py-3 text-[13.5px] text-text">
          <span className="font-medium text-warn-text">Before you raise it: </span>
          {risk[0].toUpperCase() + risk.slice(1)}.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        {retry && (
          <SoonButton className="h-12 rounded-[11px] border-0 bg-fix px-[22px] text-[15px] font-medium text-fix-ink">
            {retry}
          </SoonButton>
        )}
        <span className="text-[13px] text-fix-muted">
          {retry ? "One-click retry is coming. For now, change this in your wallet or app. " : ""}
          {r.brief.fix?.simulated === false && Object.keys(r.brief.fix?.values ?? {}).length > 0 ? (
            <Term tip="We worked this out from the transaction, but haven't test-run the fixed version on Solana.">Suggested, not simulated.</Term>
          ) : ""}
        </span>
      </div>
    </Card>
  );
}

function StepRow({ step, last, detail }: { step: Step; last: boolean; detail: [string, string | number | null][] }) {
  const title = step.program_name ?? shortId(step.program);
  if (step.status === "failed") {
    return (
      <li className="flex gap-4">
        <div className="flex w-[26px] shrink-0 justify-center pt-[3px]">
          <Cross />
        </div>
        <div className="mb-[18px] flex min-w-0 grow flex-col gap-1.5 rounded-xl border border-fail-step-border bg-fail-step-bg px-[18px] py-4">
          <span className="text-[15px] text-fail-text">
            {title} failed &mdash; instruction {step.index + 1}
          </span>
          {detail.length > 0 && (
            <dl className="m-0 mt-1 grid grid-cols-1 gap-x-6 gap-y-1.5 sm:grid-cols-2">
              {displayValues(Object.fromEntries(detail)).map((row) => (
                <div key={row.label} className="flex min-w-0 items-baseline justify-between gap-3 text-[13px]">
                  <dt className="text-fail-detail">{row.label}</dt>
                  <dd className="m-0 truncate font-mono text-xs text-fail-text" title={row.value}>
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </li>
    );
  }
  const notRun = step.status === "not_run";
  return (
    <li className={`flex gap-4 ${notRun ? "opacity-45" : ""}`}>
      <div className="flex w-[26px] shrink-0 flex-col items-center gap-1 pt-[3px]">
        {notRun ? <span className="mt-1.5 size-[7px] rounded-full border border-faint" /> : <Check />}
        {!last && <div className="w-px grow bg-line" />}
      </div>
      <div className="flex min-w-0 grow flex-col gap-1 pb-[18px]">
        <span className="text-[15px]">
          {step.label}
          {notRun && <span className="ml-2 text-xs text-faint">not reached</span>}
        </span>
        <span className="font-mono text-xs break-all text-faint">{step.program}</span>
      </div>
    </li>
  );
}

// [start, end) of the log lines belonging to top-level instruction `ix` (each starts at "invoke [1]").
function instructionRange(logs: string[], ix: number | null): [number, number] | null {
  if (ix == null) return null;
  const starts = logs.flatMap((line, i) => (/^Program \w+ invoke \[1\]$/.test(line) ? [i] : []));
  if (ix >= starts.length) return null;
  return [starts[ix], ix + 1 < starts.length ? starts[ix + 1] : logs.length];
}

function RawLog({ r }: { r: Autopsy }) {
  const [copied, setCopied] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const logs = r.tx?.logs ?? [];
  const range = instructionRange(logs, r.tx?.failed_instruction ?? null);
  const [from, to] = showAll || !range ? [0, logs.length] : range;
  const panel = useRef<HTMLDivElement>(null);

  // Bring the first highlighted (cited) line into view inside the log panel.
  useEffect(() => {
    const box = panel.current;
    const hit = box?.querySelector<HTMLElement>("[data-cited]");
    if (box && hit) box.scrollTop = Math.max(0, hit.offsetTop - box.clientHeight / 3);
  }, [from, to]);
  const cited = new Set([...Object.keys(r.log_lines).map(Number), r.tx?.failure_log].filter((n) => n != null));
  const otherSources = r.evidence.filter((e) => !/logs\[\d+\]/.test(e.source));

  return (
    <section className="flex grow flex-col gap-3.5 rounded-[18px] border border-line bg-surface p-6">
      <div className="flex items-center justify-between">
        <span className="eyebrow">Raw program log</span>
        {logs.length > 0 && (
          <button
            type="button"
            aria-label="Copy raw log"
            title={copied ? "Copied" : "Copy raw log"}
            onClick={async () => {
              await navigator.clipboard.writeText(logs.join("\n")).catch(() => {});
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="flex size-[30px] cursor-pointer items-center justify-center rounded-lg border border-line bg-transparent"
          >
            {copied ? (
              <Check size={14} />
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--muted)" strokeWidth="1.8"
                strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="9" y="9" width="11" height="11" rx="2" />
                <path d="M5 15V5a2 2 0 0 1 2-2h10" />
              </svg>
            )}
          </button>
        )}
      </div>
      {logs.length > 0 ? (
        <div
          ref={panel}
          className="relative max-h-[520px] overflow-auto rounded-xl border border-line-2 bg-bg p-4 font-mono text-[11.5px] leading-[1.85] text-log"
        >
          {logs.slice(from, to).map((line, j) => {
            const i = from + j;
            return (
              <div
                key={i}
                title={`logs[${i}]: ${line}`}
                data-cited={cited.has(i) || undefined}
                className={`break-all ${cited.has(i) ? "text-fail" : ""}`}
              >
                {condenseLog(line)}
              </div>
            );
          })}
          {r.tx?.logs_truncated && <div className="text-faint">(log truncated by the RPC)</div>}
        </div>
      ) : (
        <p className="m-0 rounded-xl border border-line-2 bg-bg p-4 font-mono text-xs text-log">
          No on-chain record: getTransaction returned null.
        </p>
      )}
      {range && (range[0] > 0 || range[1] < logs.length) && (
        <button
          type="button"
          onClick={() => setShowAll(!showAll)}
          className="cursor-pointer self-start border-0 bg-transparent p-0 text-xs text-muted underline decoration-line underline-offset-4 hover:text-text"
        >
          {showAll
            ? "Show only the failed instruction"
            : `Showing instruction ${(r.tx?.failed_instruction ?? 0) + 1} (lines ${range[0]}-${range[1] - 1} of ${logs.length}). Show all`}
        </button>
      )}
      <p className="m-0 text-xs leading-[1.55] text-faint">
        Every line in the verdict above traces back to the chain. Highlighted lines are the ones it cites.
      </p>
      {otherSources.length > 0 && (
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-xs text-faint">
          {otherSources.map((e, i) => (
            <li key={i}>
              <span className="text-muted">{e.claim}:</span>{" "}
              <span className="font-mono break-words">{e.source}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
