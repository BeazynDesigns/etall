import { Geist, Geist_Mono, Inter_Tight } from "next/font/google";

/**
 * Free tier per brief §4.3. Swap Inter Tight → PP Neue Montreal via next/font/local once the
 * licence lands. The Instrument Serif accent was retired in the light, Apple-style redesign
 * (accent words are now grey or gradient), which also saves a font download.
 */
export const display = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "500", "600"], // 600 for headlines (Apple-style semibold)
  display: "swap",
  variable: "--font-inter-tight",
  preload: true, // hero headline = LCP
});

export const sans = Geist({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist",
  preload: true,
});

export const mono = Geist_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist-mono",
  preload: false,
});

export const fontVariables = [display, sans, mono].map((f) => f.variable).join(" ");
