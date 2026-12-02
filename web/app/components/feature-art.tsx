// Small illustrations for the three landing features. Pure SVG in the site's
// palette; they animate once their <Reveal> scrolls into view (`.on-reveal`).
// The numbers shown are from the real reference transaction on the landing page.

const MONO = { fontFamily: "var(--font-plex-mono)" };
const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

function Frame({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 300 120" role="img" aria-label={label} className="on-reveal mb-3 block h-auto w-full">
      {children}
    </svg>
  );
}

// Blocks on a chain, read into log lines; the failing line turns orange.
export function ChainArt() {
  const rows = [118, 84, 132, 76, 120, 70];
  return (
    <Frame label="Blocks from the chain, read into program log lines; one line is marked as the failure.">
      {[0, 1, 2].map((i) => (
        <g key={i}>
          {i > 0 && <line x1={i * 40 - 4} y1="58" x2={i * 40 + 8} y2="58" stroke="var(--line)" strokeWidth="1.5" />}
          <rect x={8 + i * 40} y="44" width="28" height="28" rx="5" fill="var(--surface-2)" stroke="var(--line)"
            className="rise-in" style={d(i * 120)} />
        </g>
      ))}
      <path d="M128 58 H152" stroke="var(--muted)" strokeWidth="1.5" strokeDasharray="3 4" className="fade-in" style={d(420)} />
      <path d="M148 54 l5 4 -5 4" fill="none" stroke="var(--muted)" strokeWidth="1.5" className="fade-in" style={d(420)} />
      {rows.map((w, i) => (
        <g key={i}>
          <rect x="166" y={13 + i * 17} width={w} height="6" rx="3" fill="var(--line)" className="grow-in" style={d(520 + i * 90)} />
          {i === 3 && (
            <rect x="166" y={13 + i * 17} width={w} height="6" rx="3" fill="var(--fail)" className="fade-in" style={d(1300)} />
          )}
        </g>
      ))}
      <text x="250" y={13 + 3 * 17 + 6} fontSize="9" fill="var(--fail-text)" style={{ ...MONO, ...d(1400) }}
        className="fade-in">
        failed
      </text>
    </Frame>
  );
}

// Slippage scale: the 0.5% the swap failed at, and the fix sliding to 1%.
export function FixArt() {
  const x = (pct: number) => 20 + (pct / 3) * 260;
  return (
    <Frame label="A slippage scale: the swap failed at 0.5%; the fix raises it to 1%.">
      <line x1="20" y1="66" x2="280" y2="66" stroke="var(--line)" strokeWidth="2" strokeLinecap="round" />
      {[0, 0.5, 1, 1.5, 2, 2.5, 3].map((p) => (
        <line key={p} x1={x(p)} y1="61" x2={x(p)} y2="71" stroke="var(--line)" strokeWidth="1.5" />
      ))}
      {[0, 1, 2, 3].map((p) => (
        <text key={p} x={x(p)} y="92" fontSize="10" fill="var(--faint)" textAnchor="middle" style={MONO}>
          {p}%
        </text>
      ))}
      <rect x={x(0.5)} y="64" width={x(1) - x(0.5)} height="4" rx="2" fill="var(--fix)" className="grow-in" style={d(900)} />
      <g>
        <circle cx={x(0.5)} cy="66" r="5.5" fill="var(--fail)" />
        <text x={x(0.5)} y="46" fontSize="11" fill="var(--fail-text)" textAnchor="middle" style={MONO}>
          0.5%
        </text>
      </g>
      <g className="fix-marker slide-to">
        <circle cx={x(0.5)} cy="66" r="6.5" fill="var(--bg)" stroke="var(--fix)" strokeWidth="2" />
        <text x={x(0.5)} y="30" fontSize="11" fill="var(--fix-text)" textAnchor="middle" style={MONO}>
          1%
        </text>
      </g>
      <text x="280" y="112" fontSize="10" fill="var(--fix-muted)" textAnchor="end" style={{ ...MONO, ...d(1500) }} className="fade-in">
        50 → 100 bps
      </text>
    </Frame>
  );
}

// A sentence with one value linked by a dashed line to the field it came from
// (for the reference transaction, the 0.5% is read from instructions[8]).
export function ReceiptArt() {
  return (
    <Frame label="A sentence in the report, with one value linked to the transaction field it came from.">
      <rect x="6" y="16" width="160" height="88" rx="9" fill="var(--surface)" stroke="var(--line)" />
      {[
        [20, 32, 118],
        [20, 50, 52],
        [20, 68, 128],
        [20, 86, 84],
      ].map(([bx, by, w], i) => (
        <rect key={i} x={bx} y={by} width={w} height="6" rx="3" fill="var(--line)" className="grow-in" style={d(i * 100)} />
      ))}
      <g className="rise-in" style={d(500)}>
        <rect x="80" y="44" width="46" height="18" rx="5" fill="var(--fix-bg)" stroke="var(--fix-border)" />
        <text x="103" y="57" fontSize="10.5" fill="var(--fix-text)" textAnchor="middle" style={MONO}>
          0.5%
        </text>
      </g>
      <path d="M126 53 C 160 53, 165 74, 192 74" fill="none" stroke="var(--fix)" strokeWidth="1.5" strokeDasharray="4 4"
        className="fade-in" style={d(900)} />
      <g className="rise-in" style={d(1100)}>
        <rect x="192" y="58" width="104" height="32" rx="7" fill="var(--surface)" stroke="var(--line)" />
        <text x="244" y="78" fontSize="10" fill="var(--muted)" textAnchor="middle" style={MONO}>
          instructions[8]
        </text>
      </g>
    </Frame>
  );
}
