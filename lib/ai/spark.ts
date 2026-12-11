/** Brand Spark shared types and the font ids the site can render (client-safe). */
export const SPARK_FONTS = {
  "inter-tight": { label: "Inter Tight", cssVar: "--font-inter-tight" },
  "instrument-serif": { label: "Instrument Serif", cssVar: "--font-instrument-serif" },
  geist: { label: "Geist", cssVar: "--font-geist" },
  "geist-mono": { label: "Geist Mono", cssVar: "--font-geist-mono" },
  fraunces: { label: "Fraunces", cssVar: "--font-fraunces" },
  "space-grotesk": { label: "Space Grotesk", cssVar: "--font-space-grotesk" },
  "dm-serif-display": { label: "DM Serif Display", cssVar: "--font-dm-serif" },
  syne: { label: "Syne", cssVar: "--font-syne" },
  "bricolage-grotesque": { label: "Bricolage Grotesque", cssVar: "--font-bricolage" },
  "playfair-display": { label: "Playfair Display", cssVar: "--font-playfair" },
} as const;
export type SparkFont = keyof typeof SPARK_FONTS;
export const SPARK_FONT_IDS = Object.keys(SPARK_FONTS) as SparkFont[];

export type SparkDirection = {
  name: string;
  concept: string;
  palette: string[];
  display: SparkFont;
  body: SparkFont;
  tagline: string;
};
export type SparkInput = { name: string; industry: string; vibe: [string, string, string] };
export type SparkResult = { id?: string; input: SparkInput; directions: SparkDirection[] };
