"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { EXAMPLES, SIGNATURE_RE } from "@/lib/api";

// `compact`: the one-row version inside the home hero (Analyze button, read-only note).
export default function SignatureForm({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [signature, setSignature] = useState("");
  const [error, setError] = useState<string | null>(null);

  function go(sig: string) {
    sig = sig.trim();
    if (!sig) {
      setError("Paste a transaction signature first. You'll find it in your wallet's activity, or on an explorer.");
      return;
    }
    if (!SIGNATURE_RE.test(sig)) {
      setError("That doesn't look like a Solana transaction signature (86-88 base58 characters).");
      return;
    }
    router.push(`/report?sig=${encodeURIComponent(sig)}`);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    go(signature);
  }

  return (
    <>
      <form onSubmit={onSubmit} className="mt-1 flex flex-col gap-3">
        <label htmlFor="sig" className={compact ? "sr-only" : "eyebrow"}>
          Transaction signature
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="sig"
            value={signature}
            onChange={(e) => {
              setSignature(e.target.value);
              setError(null);
            }}
            placeholder={compact ? "Paste your transaction signature" : "Paste a signature"}
            spellCheck={false}
            autoComplete="off"
            className="h-14 min-w-0 grow rounded-xl border border-line bg-surface px-4 font-mono text-sm text-text outline-none placeholder:text-faint focus:border-muted"
          />
          <button
            type="submit"
            className="h-14 rounded-xl bg-fail px-7 text-[15px] font-medium text-fail-ink hover:bg-fail-hover"
          >
            {compact ? "Analyze" : "Run autopsy"}
          </button>
        </div>
        {error && (
          <p role="alert" className={`m-0 text-sm text-fail-text ${compact ? "text-center" : ""}`}>
            {error}
          </p>
        )}
      </form>

      <div className={`flex flex-wrap items-center gap-2.5 ${compact ? "mt-3 justify-center" : ""}`}>
        <span className="text-[13px] text-faint">{compact ? "Try an example:" : "Try one:"}</span>
        {EXAMPLES.map((ex) => (
          <button
            key={ex.label}
            type="button"
            onClick={() => {
              setSignature(ex.sig);
              go(ex.sig);
            }}
            className="h-8 rounded-lg border border-line bg-transparent px-3 font-mono text-xs text-muted hover:border-muted hover:text-text"
          >
            {ex.label}
          </button>
        ))}
      </div>
      {compact && (
        <p className="m-0 mt-3 text-center text-[13px] text-muted">
          No wallet connection needed. We only read public data from Solana.
        </p>
      )}
    </>
  );
}
