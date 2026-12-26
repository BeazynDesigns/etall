import { Geist, Geist_Mono, Instrument_Sans, Instrument_Serif, Inter_Tight } from "next/font/google";

/**
 * Typography (2026-12 refresh, editorial): Instrument Serif headlines, Instrument Sans text.
 * Inter Tight, Geist and Geist Mono are declared, not preloaded, for Brand Spark's previews
 * (lib/ai/spark.ts); browsers only download them when a Spark direction uses them.
 */
export const display = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-inter-tight",
  preload: false,
});

export const sans = Geist({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist",
  preload: false,
});

export const mono = Geist_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist-mono",
  preload: false,
});

export const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-instrument-serif",
  preload: true, // hero headline = LCP
});

export const text = Instrument_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-instrument-sans",
  preload: true,
});


export const fontVariables = [display, sans, mono, serif, text].map((f) => f.variable).join(" ");
