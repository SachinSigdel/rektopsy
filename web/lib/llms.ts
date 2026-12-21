// /llms.txt and /llms-full.txt (llmstxt.org): a plain-Markdown map of the site for
// AI crawlers and answer engines. Built from the same data as the pages
// (lib/blog.ts, lib/eval-stats.ts), so the facts stay in sync.

import { POSTS, type Block, type Post } from "@/lib/blog";
import { EVAL } from "@/lib/eval-stats";
import { SITE_URL } from "@/lib/site";

// Blog inline markup is already Markdown; only site-relative links need the origin.
const abs = (s: string) => s.replace(/\]\(\//g, `](${SITE_URL}/`);

const HEADER = `# Rektopsy

> Rektopsy explains why a Solana transaction failed. Paste a transaction signature and it returns the cause in plain English, the exact setting to change before retrying (for example a new slippage or compute unit limit), and whether your funds are safe, with every claim traced to a program log line or transaction field. Free, open source (MIT), read-only: no wallet connection, no signing.

Key facts:

- How it works: Rektopsy fetches the transaction from Solana mainnet, reads the program logs and transaction metadata, and decodes the error code (including custom program errors like \`0x1771\`) using the failing program's on-chain Anchor IDL. Code computes every number; a language model only phrases the result, and any sentence with a number not found in the transaction is rejected.
- Accuracy: on ${EVAL.cases} real mainnet failed transactions, the right cause in ${EVAL.correctCausePct}% of cases and ${EVAL.madeUpNumbers} made-up numbers (${EVAL.baselineMadeUpNumbers} when the same model reads the raw logs directly).
- Common causes it diagnoses: slippage tolerance exceeded (Jupiter error 6001 / 0x1771, Raydium, Meteora), compute budget exceeded, insufficient funds or rent, accounts not initialized, expired blockhash (transaction never landed), and other custom program errors.
- Funds: a transaction that landed and failed is rolled back; only the network fee is charged. One that never landed charges nothing.
- Also: a scam check for pasted messages, links and airdropped token names (rules plus ~460k known phishing domains; no AI), and an embeddable widget.
- To analyse a transaction directly: ${SITE_URL}/report?sig=<transaction signature>
`;

function blockMd(b: Block): string {
  if ("h2" in b) return `## ${b.h2}`;
  if ("p" in b) return abs(b.p);
  if ("note" in b) return `> ${abs(b.note)}`;
  if ("code" in b) return "```\n" + b.code + "\n```";
  if ("ul" in b) return b.ul.map((i) => `- ${abs(i)}`).join("\n");
  return b.ol.map((i, n) => `${n + 1}. ${abs(i)}`).join("\n");
}

function postMd(p: Post): string {
  return [
    `# ${p.title}`,
    `Source: ${SITE_URL}/blog/${p.slug} (updated ${p.updated ?? p.published})`,
    ...p.body.map(blockMd),
    "## FAQ",
    ...p.faq.map((f) => `**${f.q}**\n${f.a}`),
    "## Sources",
    p.sources.map((s) => `- [${s.label}](${s.href})`).join("\n"),
  ].join("\n\n");
}

export function llmsTxt(): string {
  return `${HEADER}
## Tools

- [Explain a failed transaction](${SITE_URL}/): paste a Solana transaction signature
- [Scam check](${SITE_URL}/check): check a DM, link or airdropped token name for scam patterns
- [Docs and API](${SITE_URL}/docs): how the analysis works, the public API (POST /autopsy, POST /scam-check) and the widget
- [Embeddable widget](${SITE_URL}/widget): add failed-transaction explanations to any app with one script tag; live playground
- [Blog](${SITE_URL}/blog): plain-English guides to Solana errors, fees and scams

## Guides

${POSTS.map((p) => `- [${p.title}](${SITE_URL}/blog/${p.slug}): ${p.description}`).join("\n")}

## Optional

- [Full text of every guide](${SITE_URL}/llms-full.txt)
- [Source code (GitHub)](https://github.com/SachinSigdel/rektopsy)
`;
}

export function llmsFullTxt(): string {
  return [HEADER, ...POSTS.map(postMd)].join("\n\n---\n\n") + "\n";
}
