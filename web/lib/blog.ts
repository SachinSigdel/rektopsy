// Blog posts, written from what people actually search for about failed Solana
// transactions and scams (Google, Reddit, YouTube, X and chatbot questions).
// Every factual claim is either from the sources listed on the post or from
// Rektopsy's own eval (eval/results.json). Inline markup: `code`, **bold**,
// [text](href). Keep numbers in sync with web/lib/eval-stats.ts.

export type Block =
  | { h2: string }
  | { p: string }
  | { ul: string[] }
  | { ol: string[] }
  | { code: string }
  | { note: string };

export type Post = {
  slug: string;
  title: string;
  description: string; // meta description, under ~160 characters
  keywords: string[];
  published: string; // ISO date
  updated?: string;
  tag: "Errors" | "Fees" | "Scams" | "Guides";
  cta: "autopsy" | "check";
  // Cover motif: a real value from the post, set large on its cover image.
  art: { big: string; caption: string; tone: "fail" | "fix" | "text" };
  body: Block[];
  faq: { q: string; a: string }[];
  sources: { label: string; href: string }[];
};

const D = "2026-12-02";

export const POSTS: Post[] = [
  {
    slug: "why-did-my-solana-transaction-fail",
    title: "Why did my Solana transaction fail? The 6 usual causes",
    description:
      "Slippage, an expired blockhash, compute limits, missing SOL for rent: how to tell which one killed your Solana transaction, and the fix for each.",
    keywords: ["solana transaction failed", "why did my solana transaction fail", "solana failed transaction", "phantom transaction failed"],
    published: D,
    updated: "2026-12-13",
    tag: "Guides",
    cta: "autopsy",
    art: { big: "failed:", caption: "the first failed line in the logs is the cause", tone: "fail" },
    body: [
      { p: "**Short answer:** most failed Solana swaps fail on **slippage**: the price moved past the minimum you accepted, so the program refused the trade. The other usual causes are running out of **compute**, not enough **SOL** (often for rent), an account that **doesn't exist yet**, an **expired blockhash**, or a program-specific **error code**. If the transaction landed, everything was rolled back and you only paid the network fee. The exact reason is in the transaction's program logs: the first line that says `failed`." },
      { p: "Failure is common on Solana. A study of the network from August 2023 to July 2024 counted over 1.5 billion failed transactions; 67.18% of them failed because a price or profit condition wasn't met, or because of an invalid status error. Most came from trading bots, which failed 58.43% of the time, against 6.22% for accounts run by people ([ISSTA 2025](https://arxiv.org/abs/2504.18055))." },
      { p: "A failed Solana transaction looks the same in every wallet: a red \"Failed\" and very little else. The real reason is always written down, though. Every transaction that reaches the chain keeps its **program logs**, and the line that explains the failure is in there. This guide covers the causes we see most often and how to recognise each one." },
      { h2: "First: did it land at all?" },
      { p: "There are two very different kinds of failure. A transaction that **landed and failed** has a record on chain: an explorer shows it, the network fee was charged, and nothing else changed. A transaction that **never landed** has no record at all: explorers say they can't find it, no fee was charged and no funds moved. If you can't find your signature anywhere, read [Blockhash not found](/blog/blockhash-not-found-transaction-expired)." },
      { h2: "1. Slippage: the price moved" },
      { p: "This is the most common failure for swaps. Your wallet set a minimum amount you would accept; by the time the swap ran, the pool would have given you less, so the program refused. On Jupiter the log says `SlippageToleranceExceeded` (error 6001, shown in hex as `0x1771`). Nothing was swapped. See [Slippage tolerance exceeded](/blog/slippage-tolerance-exceeded-solana)." },
      { h2: "2. Out of compute" },
      { p: "Every transaction asks for a compute budget. If the programs need more than that, the runtime stops them part way and the log ends with something like `exceeded CUs meter at BPF instruction`. The fix is a higher compute unit limit, not a higher priority fee. See [Compute budget exceeded](/blog/solana-compute-budget-exceeded)." },
      { h2: "3. Not enough SOL (often for rent)" },
      { p: "Either the amount really is more than you hold, or the transaction would leave an account below the minimum balance Solana requires. Creating a token account for a token you have never held locks about 0.002 SOL. See [Insufficient funds and rent](/blog/solana-insufficient-funds-rent)." },
      { h2: "4. An account that doesn't exist yet" },
      { p: "Programs built with Anchor log `AccountNotInitialized` (error 3012) when an account they expect hasn't been created. This usually means a step that creates the account was skipped or failed earlier." },
      { h2: "5. The blockhash expired" },
      { p: "Each transaction carries a recent blockhash, valid for 150 blocks. If it isn't processed in time, the network drops it. This is the \"never landed\" case above." },
      { h2: "6. A program-specific error code" },
      { p: "Anything else shows up as `custom program error: 0x...`. The code only means something to the program that raised it, so you have to look it up in that program's error list. See [How to read a custom program error](/blog/solana-custom-program-error-codes)." },
      { h2: "How to find the real reason" },
      { ol: [
        "Copy the transaction signature from your wallet's activity view (the long string, 87 or 88 characters).",
        "Open it in an explorer such as Solscan or Solana Explorer and scroll to the program logs.",
        "Find the first line that says `failed`. Outer programs repeat the error, so the first one is the root cause.",
        "Or paste the signature into Rektopsy, which does those steps for you and cites the exact log line for every claim.",
      ] },
      { note: "Rektopsy only reads public data. It never asks you to connect a wallet or sign anything, and you should be wary of any \"transaction fixer\" that does." },
    ],
    faq: [
      { q: "Do I lose money when a Solana transaction fails?", a: "If it landed and failed, you pay the network fee and nothing else changes: the swap or transfer is rolled back. If it never landed, nothing is charged at all." },
      { q: "Where can I see why my Solana transaction failed?", a: "In the program logs of the transaction, shown by explorers such as Solscan and Solana Explorer. The first line that says 'failed' is the root cause." },
      { q: "What is the most common reason a Solana swap fails?", a: "Slippage: the price moved past the minimum you set, so the swap program refused to execute. On Jupiter this is error 6001, SlippageToleranceExceeded." },
    ],
    sources: [
      { label: "Solscan: Why did my transaction fail?", href: "https://info.solscan.io/why-did-my-transaction-fail" },
      { label: "Solana docs: Transaction confirmation and expiration", href: "https://solana.com/developers/cookbook/transactions/confirmation" },
      { label: "Solana docs: Compute budget", href: "https://solana.com/docs/core/fees/compute-budget" },
      { label: "Jupiter docs: Common errors", href: "https://developers.jup.ag/docs/swap/common-errors" },
      { label: "Why does my transaction fail? A first look at failed transactions on Solana (ISSTA 2025)", href: "https://arxiv.org/abs/2504.18055" },
    ],
  },
  {
    slug: "slippage-tolerance-exceeded-solana",
    title: "“Slippage tolerance exceeded” on Solana: what it means and how to fix it",
    description:
      "Jupiter error 6001 (0x1771) means the price moved past your minimum, so the swap was refused. Your tokens are safe. Here is how to retry without overpaying.",
    keywords: ["slippage tolerance exceeded", "jupiter error 6001", "0x1771", "solana swap failed slippage", "SlippageToleranceExceeded"],
    published: D,
    tag: "Errors",
    cta: "autopsy",
    art: { big: "0x1771", caption: "SlippageToleranceExceeded · Jupiter error 6001", tone: "fail" },
    body: [
      { p: "When you swap on Solana, your wallet doesn't just say \"swap 1 SOL\". It says \"swap 1 SOL, and give me **at least** this many tokens\". That floor comes from the quote you saw, minus your slippage setting. If the price moves before the swap runs and the pool would give you less than the floor, the program refuses and the whole transaction is rolled back." },
      { h2: "How it shows up" },
      { ul: [
        "Jupiter: `SlippageToleranceExceeded`, error number 6001, written in the logs as `custom program error: 0x1771`.",
        "Meteora DAMM v2: `ExceededSlippage`, error 6002 (`0x1772`).",
        "Raydium AMM v4 logs its own check just before failing, with the amount the swap would have given and your minimum.",
        "Jupiter also has `ExactOutAmountNotMatched` (6017) for swaps where you fixed the amount you receive.",
      ] },
      { h2: "Are my funds safe?" },
      { p: "Yes. A refused swap moves no tokens. You paid the network fee for the attempt (usually a fraction of a cent, more if a priority fee was added) and nothing else. See [why failed transactions still charge a fee](/blog/solana-failed-transaction-fee)." },
      { h2: "How to fix it" },
      { ol: [
        "Get a fresh quote and try again. On fast-moving tokens, a quote can be stale within seconds.",
        "If it keeps failing, raise slippage a little. Jupiter's own guidance is to use dynamic slippage or a higher fixed value.",
        "Don't jump to a huge number. Slippage is the most you agree to lose to price movement, and bots can take that whole margin from you.",
      ] },
      { p: "When Rektopsy can read both amounts from the logs, it shows how far below your minimum the trade came. Its suggested slippage follows a fixed rule: double your current setting, at least 0.5% and at most 3%. It is labelled \"suggested, not simulated\" because nobody can promise the next price." },
      { h2: "Why does it happen so often?" },
      { p: "Popular tokens trade many times per block, and bots compete for the same pools. A swap that waits in line for a second or two can easily see a different price. That is the system working as designed: without the minimum, you would get whatever price was left." },
    ],
    faq: [
      { q: "What does Jupiter error 6001 mean?", a: "SlippageToleranceExceeded: the swap would have returned less than the minimum you set, so the program refused it. No tokens moved." },
      { q: "What is 0x1771 on Solana?", a: "It is 6001 in hexadecimal. On Jupiter's program it means SlippageToleranceExceeded." },
      { q: "Should I set slippage to 50% so it always goes through?", a: "No. Slippage is the most you agree to lose to price movement. A very high setting invites bots to trade against you and take that margin." },
    ],
    sources: [
      { label: "Jupiter docs: Common errors", href: "https://developers.jup.ag/docs/swap/common-errors" },
      { label: "Jupiter docs: Program errors", href: "https://hub.jup.ag/docs/swap-api/program-errors" },
      { label: "Jupiter v6 on-chain IDL (error 6001)", href: "https://solscan.io/account/JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4" },
    ],
  },
  {
    slug: "solana-failed-transaction-fee",
    title: "Why was I charged a fee for a failed Solana transaction?",
    description:
      "Solana charges the network fee before running your transaction, so a failed one still costs the fee. What you actually lost, and when you pay nothing.",
    keywords: ["solana failed transaction fee", "charged for failed transaction phantom", "why did i pay gas for failed transaction", "solana fee refund"],
    published: D,
    tag: "Fees",
    cta: "autopsy",
    art: { big: "0.000005 SOL", caption: "base fee per signature, charged even when it fails", tone: "text" },
    body: [
      { p: "It feels unfair: the swap didn't happen, but SOL left your wallet anyway. Here is what happened. Solana takes the fee from the fee payer **before** it runs the instructions. If an instruction fails, every other change is rolled back, but the fee stays paid, because validators still did the work of processing it." },
      { h2: "How much is it?" },
      { ul: [
        "A **base fee** of 5,000 lamports (0.000005 SOL) per signature. Most wallet transactions have one signature.",
        "An optional **priority fee**, which your wallet or app sets to get processed faster. It is the compute unit limit times a price per unit, so it is paid on the limit you asked for, not on what was used.",
      ] },
      { p: "The fee goes to the network, not to your wallet app, so there is no one who could refund it." },
      { h2: "When you pay nothing" },
      { p: "If the transaction **never landed** (for example its blockhash expired, or the wallet's simulation stopped it before sending) no fee is charged. An explorer won't find the signature at all." },
      { h2: "Did I lose anything else?" },
      { p: "Usually not. A failed swap moves no tokens. One thing to check is whether an earlier step in the same transaction succeeded on its own, but on Solana all instructions in a transaction succeed or fail together, so a failed transaction rolls back every step, apart from the fee." },
      { h2: "How to stop paying for failures" },
      { ul: [
        "Keep slippage sensible and retry with a fresh quote instead of resending the same transaction.",
        "Don't force a transaction your wallet warned would fail. The simulation is usually right.",
        "If an app sets a very high priority fee, you pay it on every attempt, failed or not.",
      ] },
    ],
    faq: [
      { q: "Can I get a refund for a failed Solana transaction fee?", a: "No. Network fees go to the network, not to your wallet app, and they are not refundable." },
      { q: "How much does a failed Solana transaction cost?", a: "The base fee of 5,000 lamports (0.000005 SOL) per signature, plus any priority fee your wallet or app added." },
      { q: "Why didn't I get charged for some failed transactions?", a: "Transactions that never reached the chain, such as ones with an expired blockhash or ones your wallet stopped after simulating, are not charged." },
    ],
    sources: [
      { label: "Solana docs: Fee structure", href: "https://solana.com/docs/core/fees/fee-structure" },
      { label: "Solana docs: Compute budget", href: "https://solana.com/docs/core/fees/compute-budget" },
    ],
  },
  {
    slug: "blockhash-not-found-transaction-expired",
    title: "“Blockhash not found” and expired transactions on Solana",
    description:
      "If an explorer can't find your Solana transaction, it most likely never landed: no fee, no funds moved. What blockhash expiry is and how to resend safely.",
    keywords: ["blockhash not found", "solana transaction expired", "block height exceeded", "solana transaction not found"],
    published: D,
    tag: "Errors",
    cta: "autopsy",
    art: { big: "150 blocks", caption: "how long a recent blockhash stays valid", tone: "text" },
    body: [
      { p: "Every Solana transaction includes a **recent blockhash**: a reference to a recent block that proves the transaction is fresh. Validators only accept it for 150 blocks. After that the network drops it, and it never appears on chain." },
      { h2: "What you will see" },
      { ul: [
        "`Blockhash not found` when sending.",
        "`block height exceeded` (TransactionExpiredBlockheightExceededError) from apps that wait for confirmation.",
        "An explorer that says it can't find the signature.",
      ] },
      { h2: "Is my money safe?" },
      { p: "Yes. A transaction that never landed changed nothing: no fee was charged and no tokens moved. If your balance looks different, check for a **different** transaction that did land." },
      { h2: "How long is 150 blocks?" },
      { p: "It depends on block times. Solana's docs describe the window as about a minute with 400 ms slots, and note that it gets shorter in seconds as slots get faster, because the limit is counted in blocks. In practice: if you leave a signing popup open for a while, the transaction can expire before you approve it." },
      { h2: "How to fix it" },
      { ol: [
        "Start again from the app so it fetches a fresh blockhash, then sign promptly.",
        "Don't resend the old signed transaction; it carries the old blockhash.",
        "If the network is busy, a modest priority fee helps the transaction get processed within the window.",
      ] },
      { note: "Why Rektopsy won't guess here: with no on-chain record, there are no logs to read. We say it never reached the chain and that no funds moved, and we don't claim a cause we can't prove." },
    ],
    faq: [
      { q: "What does 'Blockhash not found' mean on Solana?", a: "The transaction's recent blockhash was too old (or unknown to the validator), so the network dropped it. It never landed." },
      { q: "Was I charged for an expired Solana transaction?", a: "No. Transactions that never land are not charged a fee and change no balances." },
      { q: "How long is a Solana blockhash valid?", a: "150 blocks. The time in seconds depends on block times, roughly a minute or less." },
    ],
    sources: [
      { label: "Solana docs: Transaction confirmation and expiration", href: "https://solana.com/developers/cookbook/transactions/confirmation" },
      { label: "Solana docs: Retrying transactions", href: "https://solana.com/docs/advanced/retry" },
      { label: "Helius: How to deal with blockhash errors on Solana", href: "https://www.helius.dev/blog/how-to-deal-with-blockhash-errors-on-solana" },
    ],
  },
  {
    slug: "solana-compute-budget-exceeded",
    title: "Solana “compute budget exceeded”: the fix is the limit, not the fee",
    description:
      "\"exceeded CUs meter\" means your transaction ran out of compute units. Raising the priority fee won't help; raising the compute unit limit will.",
    keywords: ["solana compute budget exceeded", "exceeded CUs meter", "ComputationalBudgetExceeded", "solana compute unit limit"],
    published: D,
    tag: "Errors",
    cta: "autopsy",
    art: { big: "1,400,000 CU", caption: "the most compute one transaction can request", tone: "fix" },
    body: [
      { p: "Solana meters work in **compute units** (CU). Every transaction has a compute unit limit, and if the programs it calls use more than that, the runtime stops them part way. The whole transaction is rolled back; only the fee is charged." },
      { h2: "What it looks like" },
      { code: "Program JUP6Lkb... consumed 199850 of 200000 compute units\nProgram JUP6Lkb... failed: exceeded CUs meter at BPF instruction" },
      { p: "The `consumed X of Y` line is the giveaway: X is right at the limit Y." },
      { h2: "Where the limit comes from" },
      { ul: [
        "If the transaction sets no limit, legacy and v0 transactions get a default of 200,000 CU per non-builtin instruction and 3,000 per builtin one, such as System Program calls.",
        "A `SetComputeUnitLimit` instruction overrides that, up to a maximum of 1,400,000 CU per transaction.",
        "Most wallets and apps set the limit for you after simulating the transaction.",
      ] },
      { h2: "The fix" },
      { p: "Raise the **compute unit limit**. A higher priority fee doesn't add compute: it only bids for faster processing. Rektopsy's rule is to take what the transaction consumed before it was stopped, multiply by 1.5 (it stopped early, so the true need is higher), round up to the next 1,000, and cap at 1,400,000." },
      { p: "Don't set the limit far higher than needed: the priority fee is charged on the limit you request, not on what you use." },
      { h2: "How common is it?" },
      { p: "For regular wallet users it's rare, because wallets simulate first and size the limit. In the 25 real mainnet failures Rektopsy is tested on, two of the three compute failures came from bots that set tight limits on purpose." },
    ],
    faq: [
      { q: "Will a higher priority fee fix 'exceeded CUs meter'?", a: "No. Priority fees buy faster processing, not more compute. Raise the compute unit limit instead." },
      { q: "What is the maximum compute unit limit on Solana?", a: "1,400,000 compute units per transaction." },
      { q: "Do I pay for unused compute units?", a: "The priority fee is charged on the limit you request, so an oversized limit with a priority fee costs more than needed." },
    ],
    sources: [
      { label: "Solana docs: Compute budget", href: "https://solana.com/docs/core/fees/compute-budget" },
      { label: "Solana cookbook: How to optimize compute requested", href: "https://solana.com/developers/cookbook/transactions/optimize-compute" },
      { label: "Solana docs: Fee structure", href: "https://solana.com/docs/core/fees/fee-structure" },
    ],
  },
  {
    slug: "solana-insufficient-funds-rent",
    title: "Solana “insufficient funds” when your wallet has SOL: rent explained",
    description:
      "Why Solana says insufficient funds when you can see SOL in your wallet: fees, the rent-exempt minimum, and the ~0.002 SOL a new token account needs.",
    keywords: ["solana insufficient funds", "insufficient funds for rent", "solana rent exempt", "custom program error 0x1", "insufficient lamports"],
    published: D,
    tag: "Errors",
    cta: "autopsy",
    art: { big: "0.00203928 SOL", caption: "the rent deposit a token account needs", tone: "text" },
    body: [
      { p: "\"Insufficient funds\" on Solana doesn't always mean you're trying to send more than you have. Often the problem is what would be **left over**." },
      { h2: "Three different errors with similar names" },
      { ul: [
        "**System Program**, `Transfer: insufficient lamports X, need Y`: the SOL transfer itself is bigger than the balance. The log gives both numbers, so the shortfall is exact.",
        "**SPL Token**, error 1 (`InsufficientFunds`, shown as `0x1`): the token account holds fewer tokens than the transfer.",
        "**Runtime**, `InsufficientFundsForRent`: after the transaction, an account would sit below the minimum balance it must keep.",
      ] },
      { h2: "What is rent?" },
      { p: "Every account on Solana must hold a minimum amount of SOL proportional to its size, called the **rent-exempt minimum**. A standard token account (165 bytes) needs 0.00203928 SOL. That SOL is locked, not spent: you get it back if the account is closed." },
      { p: "This is why your first purchase of a new token costs a little more: the transaction creates a token account for it, and that account needs its deposit." },
      { h2: "How to fix it" },
      { ol: [
        "Leave a buffer of SOL in your wallet for fees and new accounts instead of swapping your whole balance.",
        "If you're sending your entire SOL balance, send slightly less so the account can pay the fee.",
        "Closing token accounts you no longer use returns their deposit, but only use your wallet's built-in tools. Fake \"reclaim SOL\" sites are a common drainer lure.",
      ] },
      { note: "Error code 0x1 means different things in different programs: insufficient funds in SPL Token, but something else elsewhere. Always check which program raised it. See [How to read a custom program error](/blog/solana-custom-program-error-codes)." },
    ],
    faq: [
      { q: "Why does Solana say insufficient funds when I have SOL?", a: "Usually because the transaction would leave an account below its rent-exempt minimum, or not enough for the fee, even if your balance covers the amount itself." },
      { q: "How much SOL does a token account need?", a: "A standard token account needs 0.00203928 SOL as its rent-exempt deposit. It is returned if the account is closed." },
      { q: "What does custom program error 0x1 mean?", a: "It depends on the program. In SPL Token it is InsufficientFunds; other programs use code 1 for other errors." },
    ],
    sources: [
      { label: "Solana docs: Accounts (rent)", href: "https://solana.com/docs/core/accounts" },
      { label: "Phantom help: Why am I seeing 'Not enough funds'?", href: "https://help.phantom.com/hc/en-us/articles/30698882147859-Why-am-I-seeing-Not-Enough-Funds-when-sending-a-transaction" },
      { label: "SPL Token error codes (source)", href: "https://github.com/solana-program/token/blob/main/program/src/error.rs" },
    ],
  },
  {
    slug: "solana-custom-program-error-codes",
    title: "How to read a Solana “custom program error: 0x...”",
    description:
      "Turn a hex code like 0x1771 into a named error: convert to decimal, find which program raised it, and look it up in that program's error list.",
    keywords: ["custom program error", "solana error codes", "0x1771", "anchor error codes", "solana error 6000"],
    published: D,
    tag: "Errors",
    cta: "autopsy",
    art: { big: "0x1771 → 6001", caption: "hex to decimal, then the program’s own error list", tone: "fail" },
    body: [
      { p: "`custom program error: 0x1771` is about as unhelpful as an error gets. It has three parts you need to work out: which program, which number, and what that number means **to that program**." },
      { h2: "Step 1: find the program" },
      { p: "The line looks like `Program <address> failed: custom program error: 0x1771`. The address is the program that refused. If several programs report failure, the **first** `failed` line is the root cause; the ones after it are callers passing the error up." },
      { h2: "Step 2: convert hex to decimal" },
      { p: "`0x1771` is hexadecimal. In decimal it is 6001. Any programmer's calculator will convert it." },
      { h2: "Step 3: read the number" },
      { ul: [
        "**6000 and up**: an error defined by that program. Look it up in its IDL or source. On Jupiter, 6001 is `SlippageToleranceExceeded`. On Meteora DAMM v2, 6002 is `ExceededSlippage`. The same number means different things in different programs.",
        "**100 to 5999** in an Anchor program: a framework error shared by all Anchor programs, such as 2006 `ConstraintSeeds` or 3012 `AccountNotInitialized`.",
        "**Small numbers** (0, 1, 2...) usually come from older, non-Anchor programs like SPL Token, where 1 is `InsufficientFunds`.",
      ] },
      { h2: "Where to look it up" },
      { p: "Many Anchor programs publish their IDL on chain, and explorers show it on the program's page. Otherwise the program's open-source repository has an `error.rs` file. If you can't find it, the honest answer is \"unknown\": a guessed meaning is worse than none." },
      { note: "Rektopsy follows exactly this order: the program's own error log, runtime errors, a table of known programs, the program's on-chain IDL, and otherwise \"unknown\". It never guesses." },
    ],
    faq: [
      { q: "What is 0x1771 on Solana?", a: "Hex for 6001. On Jupiter's aggregator program that is SlippageToleranceExceeded; on another program it could mean something else." },
      { q: "What are Anchor error codes 2000 to 5999?", a: "Framework errors shared by every Anchor program, such as constraint failures (2000s) and account errors (3000s, e.g. 3012 AccountNotInitialized)." },
      { q: "Why does the same error code mean different things?", a: "Custom error codes are defined by each program. Only the program that raised the error can tell you what its number means." },
    ],
    sources: [
      { label: "Anchor framework source (error codes in lang/src/error.rs)", href: "https://github.com/solana-foundation/anchor" },
      { label: "Jupiter docs: Program errors", href: "https://hub.jup.ag/docs/swap-api/program-errors" },
      { label: "Metaplex: How to diagnose Solana transaction errors", href: "https://developers.metaplex.com/guides/general/how-to-diagnose-solana-transaction-errors" },
    ],
  },
  {
    slug: "phantom-transaction-simulation-failed",
    title: "Phantom says “transaction simulation failed”. What now?",
    description:
      "Your wallet tested the transaction before sending and it would have failed. Why that's usually good news, the common causes, and when not to force it.",
    keywords: ["transaction simulation failed", "phantom simulation failed", "this transaction may fail", "solana simulation failed"],
    published: D,
    tag: "Guides",
    cta: "check",
    art: { big: "simulate", caption: "a failed dry run costs no fee", tone: "fix" },
    body: [
      { p: "Before sending, wallets like Phantom run your transaction against the current state of the chain without broadcasting it. That dry run is called a **simulation**. If it fails, the wallet warns you or blocks the send." },
      { h2: "Why that's good news" },
      { p: "A transaction stopped at simulation never reaches the chain, so you pay **no fee**. If it had been sent, it would most likely have failed on chain and cost the fee anyway." },
      { h2: "Common causes" },
      { ul: [
        "The price moved and the swap would hit its slippage limit.",
        "Not enough SOL left for fees or a new account's rent.",
        "The transaction would run out of compute.",
        "The token can't be sold or transferred (some scam tokens are built this way).",
        "The simulation used slightly stale data. Refreshing and trying once more is reasonable.",
      ] },
      { h2: "When not to force it" },
      { p: "If the warning keeps coming back, don't push it through. And be especially careful if the site **asks** you to ignore wallet warnings: drainer sites do this because the wallet has correctly spotted that the transaction moves your assets." },
      { h2: "A different warning: \"may be unsafe\"" },
      { p: "A message that a site or transaction may be malicious is not a simulation failure. It means the wallet's security checks flagged it. Close the site. If you got there from a DM or a link in a token's name, [check the message first](/check)." },
    ],
    faq: [
      { q: "Does a failed simulation cost a fee?", a: "No. The transaction was never sent, so no network fee is charged." },
      { q: "Should I ignore 'transaction simulation failed' and send anyway?", a: "Usually not. A failed simulation is normally right, and a site that tells you to ignore wallet warnings is a red flag." },
    ],
    sources: [
      { label: "Phantom help: Security tips", href: "https://help.phantom.com/hc/en-us/articles/13515761228051" },
      { label: "Phantom help: 'This account might be malicious'", href: "https://help.phantom.com/hc/en-us/articles/39776532231571" },
      { label: "Phantom docs: Lighthouse (transaction guards)", href: "https://docs.phantom.com/developer-powertools/lighthouse" },
    ],
  },
  {
    slug: "solana-airdrop-scam-tokens",
    title: "Random tokens appeared in my Solana wallet. Should I sell them?",
    description:
      "Unknown airdropped tokens and NFTs with a URL in the name are bait for wallet drainers. Why selling or 'claiming' them is the trap, and what to do instead.",
    keywords: ["solana scam tokens", "airdropped tokens in wallet", "solana airdrop scam", "should i sell airdropped tokens", "wallet drainer"],
    published: D,
    tag: "Scams",
    cta: "check",
    art: { big: "“Claim now”", caption: "the token is the bait, the site is the trap", tone: "fail" },
    body: [
      { p: "Sending a token to any Solana address is cheap, so scammers airdrop tokens and NFTs to huge numbers of wallets. The token itself usually can't hurt you. What it **asks you to do** can." },
      { h2: "How the trap works" },
      { ol: [
        "A token arrives with a name like a website, or a fake \"reward\" or \"claim\" message.",
        "You visit the site to claim or sell it. It looks like a real project, such as Jupiter, Raydium or a wallet.",
        "It asks you to connect your wallet and approve a transaction. That transaction transfers your real tokens and SOL to the scammer. This is a **drainer**.",
      ] },
      { h2: "What to do" },
      { ul: [
        "**Don't visit** any link in the token's name or description.",
        "**Don't try to sell or swap it** through an unfamiliar site. Some scam tokens can't be sold at all; their only purpose is to get you to a site.",
        "**Hide it** in your wallet. Phantom and Solflare both let you hide spam tokens.",
        "If you want the rent deposit back, use your wallet's own burn or close feature and check exactly which token you're burning: burns can't be undone.",
      ] },
      { h2: "If you already signed something" },
      { p: "Move whatever is left to a new wallet with a new recovery phrase as soon as you can, and revoke any approvals the site was given. If you typed your recovery phrase anywhere, assume the wallet is compromised: a new wallet is the only fix." },
      { note: "Paste the token's name, the link, or the message that came with it into Rektopsy's scam check. It points out the red flags and quotes the exact words, without you visiting anything." },
    ],
    faq: [
      { q: "Are airdropped tokens on Solana dangerous?", a: "Holding them is generally harmless. The danger is the site they point you to, which asks you to sign a transaction that drains your wallet." },
      { q: "Should I sell unknown tokens that appeared in my wallet?", a: "No, not through any site they point to. Hide them instead. Selling attempts are a common route to drainer sites." },
      { q: "What is a wallet drainer?", a: "A malicious site that gets you to sign a transaction or approval that moves your tokens and SOL to the scammer." },
    ],
    sources: [
      { label: "Solflare help: Avoiding scams with airdropped NFTs and tokens", href: "https://help.solflare.com/en/articles/9267784-avoiding-scams-with-airdropped-nfts-and-tokens-in-solflare" },
      { label: "Magic Eden: Identifying and avoiding fraudulent airdrops", href: "https://help.magiceden.io/en/articles/6509737-protecting-yourself-from-nft-scams-a-guide-to-identifying-and-avoiding-fraudulent-airdrops" },
      { label: "Solana: Staying safe on Solana", href: "https://solana.com/learn/staying-safe-on-solana" },
    ],
  },
  {
    slug: "solana-fake-support-seed-phrase-scam",
    title: "“Support” DMed me to validate my wallet: Solana support scams",
    description:
      "Real support never DMs first and never asks for your recovery phrase. How fake Discord, Telegram and X support scams work, and the words that give them away.",
    keywords: ["solana support scam", "phantom support scam", "validate wallet scam", "seed phrase scam", "discord crypto scam dm"],
    published: D,
    tag: "Scams",
    cta: "check",
    art: { big: "“validate your wallet”", caption: "real support never DMs first", tone: "fail" },
    body: [
      { p: "You ask a question in a project's Discord or reply to a post on X. Minutes later, someone from \"support\" messages you. They're friendly, they know the problem, and they have a link that will fix it. This is one of the most common scams in crypto." },
      { h2: "The two rules that catch almost all of them" },
      { ol: [
        "**Real support doesn't DM you first.** Raydium, for example, says it never messages users first and that support happens in public channels.",
        "**Nobody legitimate needs your recovery phrase.** Not support, not a \"validator\", not a site that \"synchronises\" or \"rectifies\" your wallet. Anyone with the phrase controls the wallet.",
      ] },
      { h2: "Words that give them away" },
      { ul: [
        "\"Validate\", \"synchronize\", \"rectify\" or \"migrate\" your wallet.",
        "Urgency: \"your wallet will be suspended\", \"claim within 24 hours\".",
        "A link that looks almost right: a swapped letter, an extra word, an unusual domain ending.",
        "Moving the chat to Telegram or WhatsApp, or a \"ticket\" in a DM.",
      ] },
      { h2: "A newer variant: the fake wallet pop-up" },
      { p: "Security researchers reported sites that connect to your real Phantom wallet, then show a **fake** \"update\" window inside the web page asking for your recovery phrase. Your wallet will never ask for your phrase in a website's window." },
      { h2: "If you already shared your phrase" },
      { p: "Create a new wallet with a new phrase right away and move everything you can to it. Changing the password doesn't help: the phrase is the wallet." },
    ],
    faq: [
      { q: "Will Phantom or Solana support ever DM me?", a: "Legitimate projects don't DM first and never ask for your recovery phrase. Treat any unsolicited 'support' message as a scam." },
      { q: "What does 'validate your wallet' mean?", a: "Nothing real. It is a pretext used by scammers to get your recovery phrase or a signature." },
      { q: "What should I do if I gave someone my seed phrase?", a: "Create a new wallet with a new phrase immediately and move your remaining funds. The old wallet can't be made safe again." },
    ],
    sources: [
      { label: "Phantom help: Security tips", href: "https://help.phantom.com/hc/en-us/articles/13515761228051" },
      { label: "Raydium docs: Trust and safety", href: "https://docs.raydium.io/getting-started/trust-and-safety" },
      { label: "Solana: Staying safe on Solana", href: "https://solana.com/learn/staying-safe-on-solana" },
      { label: "Cointelegraph: Phantom users targeted by fake update pop-ups", href: "https://cointelegraph.com/news/phantom-wallet-users-targeted-fake-update-phishing-attack" },
    ],
  },
  {
    slug: "ask-chatgpt-why-solana-transaction-failed",
    title: "Can you ask ChatGPT why your Solana transaction failed?",
    description:
      "We gave a chatbot the raw logs of 25 real failed transactions. It got the cause right 88% of the time and put 8 numbers in its answers that weren't in the data.",
    keywords: ["chatgpt solana transaction failed", "ai explain blockchain transaction", "llm hallucination crypto", "explain solana error ai"],
    published: D,
    tag: "Guides",
    cta: "autopsy",
    art: { big: "88% vs 100%", caption: "right cause: raw logs to a chatbot vs Rektopsy, 25 real txs", tone: "fix" },
    body: [
      { p: "More people now paste errors into a chatbot before they search. For a failed transaction that's a reasonable instinct: the logs are dense, and a language model is good at turning dense text into plain words. We tested how well it works." },
      { h2: "The test" },
      { p: "We took 25 real failed (and a few successful) Solana mainnet transactions, with a known cause for each. We gave a capable open model (gpt-oss-120b) the raw error and logs and asked it to explain the cause, the fix, and whether funds were safe. Then we compared that with Rektopsy, which uses the **same model** only to turn facts already extracted by code into sentences." },
      { h2: "What we found" },
      { ul: [
        "**Cause:** the raw-logs approach was right 88% of the time; Rektopsy's pipeline 100%.",
        "**Numbers not in the data:** 8 for the raw-logs approach. One was invented; seven were the model's own maths or rounding, correct but impossible to trace to the transaction. Rektopsy: 0.",
        "**Fix usefulness** (scored 0 to 2): 1.04 versus 1.96. A typical raw answer said \"try increasing slippage\"; the pipeline gives the value and the rule behind it.",
        "**Speed:** about 15 seconds versus about 3 seconds, median.",
      ] },
      { p: "The full method and caveats are in our open-source repository: the cause labels come from the same logs the pipeline reads, and the fix scores were assigned by an AI assistant." },
      { h2: "Why the gap" },
      { p: "Explaining a failure needs two different skills. **Finding the facts**, such as which program failed first, what the minimum was and what the trade would have given, is exact work that code does reliably. **Explaining them** is what language models do well. Asking a model to do both from raw logs means trusting it with arithmetic and log parsing it wasn't built for." },
      { h2: "If you do use a chatbot" },
      { ul: [
        "Give it the program logs, not just the error message.",
        "Check any number it gives you against the explorer.",
        "Ignore any \"fix\" that involves a website, connecting your wallet, or your recovery phrase. People have been sent to phishing sites by AI-written answers and code.",
      ] },
    ],
    faq: [
      { q: "Is ChatGPT accurate at explaining failed crypto transactions?", a: "Partly. In our test of 25 real Solana transactions, a capable model reading raw logs got the cause right 88% of the time but included 8 numbers that couldn't be traced to the transaction." },
      { q: "How does Rektopsy avoid made-up numbers?", a: "Code extracts every fact and computes every fix value. The language model only writes sentences, and any sentence containing a number not in the facts is rejected." },
    ],
    sources: [
      { label: "Rektopsy eval method and results (GitHub)", href: "https://github.com/SachinSigdel/rektopsy#evaluation" },
      { label: "heise: ChatGPT-written code with a fraudulent API cost a programmer $2,500", href: "https://heise.de/-10169338" },
    ],
  },
];

export function getPost(slug: string): Post | undefined {
  return POSTS.find((p) => p.slug === slug);
}

export function readingMinutes(post: Post): number {
  const text = post.body
    .map((b) => ("p" in b ? b.p : "h2" in b ? b.h2 : "note" in b ? b.note : "code" in b ? b.code : ("ul" in b ? b.ul : b.ol).join(" ")))
    .join(" ");
  return Math.max(1, Math.round(text.split(/\s+/).length / 220));
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
