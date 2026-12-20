export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export const SIGNATURE_RE = /^[1-9A-HJ-NP-Za-km-z]{86,88}$/;

// Real mainnet transactions from eval/cases.json, used by the "Try one" chips.
export const EXAMPLES = [
  {
    label: "not enough SOL",
    sig: "2LwJPE79KPLo1S1BjVX4DkKwECK2s3VSqpJfdgPp5n2Pn6AgcxBjNAmLPW3gHrDF9FwJPLo768BMZwWtfqUUmxXA",
  },
  {
    label: "slippage exceeded",
    sig: "2KhUjNQsVikHC6JnpigNW4fhspGJYPM7SsgutEXjR6mj8ufLgSdVwA9KZEeMjCdhxGcMMMJG91rUyYM9h32c94zX",
  },
  {
    label: "compute budget",
    sig: "5qF9ozWpdZoRKwQSxS7GZqn55RiXCtAGRabjZRArXf1TcHKcDwdRUDkaLjzRyR4DgmyJHPgLqEsKpMZ9xR9gLvMb",
  },
];

export type Step = {
  index: number;
  label: string;
  program: string;
  program_name: string | null;
  status: "ok" | "failed" | "not_run";
};

export type Autopsy = {
  signature: string;
  category: string;
  cause: string;
  fix: string;
  funds: string;
  evidence: { claim: string; source: string }[];
  log_lines: Record<string, string>;
  meta: { mode: "llm" | "template"; tokens: number; latency_ms: number };
  tx: {
    slot: number;
    block_time: number | null;
    failed_instruction: number | null;
    failure_log: number | null;
    steps: Step[];
    compute_consumed: number | null;
    compute_limit: number | null;
    programs_touched: number;
    logs: string[];
    logs_truncated: boolean;
  } | null;
  brief: {
    cause?: {
      error_name?: string | null;
      error_message?: string | null;
      custom_code?: number | null;
      failing_program_name?: string | null;
      failing_program?: string | null;
      called_by_program_name?: string | null;
      // How sure the cause is: from the program's own log/IDL or Solana (confirmed), our
      // local error table (probable), or not identified (unknown). Set by fixes.CONFIDENCE.
      confidence?: "confirmed" | "probable" | "unknown";
      resolved_by?: string | null;
      summary?: string;
      source?: string | null;
    };
    fix?: {
      action?: string;
      values?: Record<string, string | number | null>;
      rule?: string;
      simulated?: boolean;
      risk?: string;
    } | null;
    // safe is null while a transaction is still pending (not final).
    funds: { safe: boolean | null; fee_sol?: string; fee_charged?: boolean | null };
  };
};

// An API error that keeps its HTTP status, so the report can say what kind of problem it was.
export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function fetchAutopsy(signature: string, signal?: AbortSignal): Promise<Autopsy> {
  let resp: Response;
  try {
    resp = await fetch(`${API_URL}/autopsy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ signature }),
      signal,
    });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    throw new ApiError(`Can't reach the Rektopsy API at ${API_URL}.`, 0);
  }
  const body = await resp.json().catch(() => ({}));
  if (!resp.ok) throw new ApiError(typeof body.detail === "string" ? body.detail : `Request failed (${resp.status}).`, resp.status);
  return body as Autopsy;
}

export type ScamVerdict = "likely_scam" | "suspicious" | "no_red_flags";

export type RedFlag = {
  rule: string;
  severity: "high" | "medium";
  title: string;
  why: string;
  match: string;
  quote: string;
  start?: number;
  end?: number;
};

export type ScamCheck = {
  verdict: ScamVerdict;
  headline: string;
  advice: string[];
  red_flags: RedFlag[];
  links: { host: string; status: "official" | "blocklisted" | "lookalike" | "shortener" | "unknown"; detail: string; real?: string | null }[];
  model: { score_pct: number; threshold_pct: number; flagged: boolean; top_words: string[]; trained_on: number };
  lists_checked: string[];
  lists_unavailable: string[];
};

export async function fetchScamCheck(text: string, signal?: AbortSignal): Promise<ScamCheck> {
  let resp: Response;
  try {
    resp = await fetch(`${API_URL}/scam-check`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
      signal,
    });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    throw new Error(`Can't reach the Rektopsy API at ${API_URL}.`);
  }
  const body = await resp.json().catch(() => ({}));
  if (!resp.ok) throw new Error(typeof body.detail === "string" ? body.detail : `Request failed (${resp.status}).`);
  return body as ScamCheck;
}
