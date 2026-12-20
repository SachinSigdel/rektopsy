import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Instrument_Serif } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import BackToTop from "./components/back-to-top";
import { THEME_SCRIPT } from "./components/theme-toggle";
import "./globals.css";

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  weight: ["400", "500"],
  subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  weight: ["400", "500"],
  subsets: ["latin"],
});

const serif = Instrument_Serif({
  variable: "--font-serif",
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
});

const DESCRIPTION =
  "Why did your Solana transaction fail? Paste the signature: get the cause in plain English, the exact fix, and whether your funds are safe. Free, read-only.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Rektopsy: why did my Solana transaction fail?",
  description: DESCRIPTION,
  applicationName: "Rektopsy",
  keywords: ["solana transaction failed", "why did my solana transaction fail", "solana error decoder",
    "slippage tolerance exceeded", "solana scam checker", "failed transaction explorer"],
  robots: { index: true, follow: true },
  // Search Console / Bing Webmaster ownership tags, set in Vercel env (only rendered when set).
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
  },
  openGraph: {
    siteName: "Rektopsy",
    type: "website",
    locale: "en_GB",
    title: "Rektopsy: why did my Solana transaction fail?",
    description: DESCRIPTION,
    images: [{ url: "/api/og", width: 1200, height: 630, alt: "Rektopsy: your transaction died, here is the autopsy." }],
  },
  twitter: { card: "summary_large_image", images: ["/api/og"] },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning // THEME_SCRIPT may switch data-theme before React loads
      className={`${plexSans.variable} ${plexMono.variable} ${serif.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        {children}
        <BackToTop />
      </body>
    </html>
  );
}
