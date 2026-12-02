import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactNode } from "react";

// Shared by the share-card and blog-cover image routes (Satori via next/og).

const font = (file: string) => readFile(join(process.cwd(), "assets/fonts", file));
const fontsReady = Promise.all([
  font("instrument-serif-latin-400-normal.woff"),
  font("ibm-plex-sans-latin-400-normal.woff"),
  font("ibm-plex-sans-latin-500-normal.woff"),
  font("ibm-plex-mono-latin-400-normal.woff"),
]);

export async function ogFonts() {
  const [serif, sans, sansMedium, mono] = await fontsReady;
  return [
    { name: "Serif", data: serif, weight: 400 as const, style: "normal" as const },
    { name: "Plex", data: sans, weight: 400 as const, style: "normal" as const },
    { name: "Plex", data: sansMedium, weight: 500 as const, style: "normal" as const },
    { name: "Mono", data: mono, weight: 400 as const, style: "normal" as const },
  ];
}

export const C = {
  bg: "#0B0C0E",
  text: "#EDEAE3",
  text2: "#C9C5BB",
  muted: "#9A968C",
  faint: "#6F6C65",
  line: "#262A2F",
  fail: "#E8703A",
  failText: "#F0906B",
  failBg: "#2A1410",
  failBorder: "#5A2A1C",
  fix: "#4FB3A0",
  fixText: "#7FC9BA",
  fixBody: "#D6DEDB",
  fixBg: "#10181A",
  fixBorder: "#234641",
};

export function Pulse() {
  return (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke={C.fail} strokeWidth="1.6"
      strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12h4l2 5 4-12 2 7h6" />
    </svg>
  );
}

export function Brand({ right }: { right?: ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <Pulse />
        <span style={{ fontFamily: "Serif", fontSize: 38 }}>Rektopsy</span>
      </div>
      {right}
    </div>
  );
}
