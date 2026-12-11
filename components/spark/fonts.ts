import {
  Bricolage_Grotesque,
  DM_Serif_Display,
  Fraunces,
  Playfair_Display,
  Space_Grotesk,
  Syne,
} from "next/font/google";

/** Extra faces Brand Spark can render. Not preloaded; only fetched when a direction uses them. */
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  preload: false,
});
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
  preload: false,
});
const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-dm-serif",
  display: "swap",
  preload: false,
});
const syne = Syne({ subsets: ["latin"], variable: "--font-syne", display: "swap", preload: false });
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
  preload: false,
});
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
  preload: false,
});

export const sparkFontVars = [fraunces, spaceGrotesk, dmSerif, syne, bricolage, playfair]
  .map((f) => f.variable)
  .join(" ");
