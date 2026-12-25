/**
 * Line icons for IconMorph, drawn in a 100×100 box as SVG path data. Each is stroked onto a small
 * canvas and sampled into particles, so any path works, open or closed, in one stroke or many.
 */
export const MORPH_ICONS = {
  // Services
  brand: {
    label: "Brand",
    d: "M50 8 L78 46 L60 92 H40 L22 46 Z M50 8 V50 M44 56 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0",
  },
  digital: {
    label: "Digital",
    d: "M10 18 H90 V82 H10 Z M10 32 H90 M40 48 L28 60 L40 72 M60 48 L72 60 L60 72 M55 45 L45 75",
  },
  ai: {
    label: "AI",
    d: "M42 14 C45 38 50 43 74 46 C50 49 45 54 42 78 C39 54 34 49 10 46 C34 43 39 38 42 14 Z M78 8 C79 17 81 19 90 20 C81 21 79 23 78 32 C77 23 75 21 66 20 C75 19 77 17 78 8 Z M76 66 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0",
  },
  growth: {
    label: "Growth",
    d: "M12 88 H90 M22 88 V70 M40 88 V58 M58 88 V46 M76 88 V34 M14 56 L36 38 L52 48 L84 16 M68 16 H84 V32",
  },
  make: {
    label: "Make",
    d: "M50 10 L86 28 V72 L50 90 L14 72 V28 Z M14 28 L50 46 L86 28 M50 46 V90 M32 19 L68 37",
  },
  // Supporting shapes
  plus: { label: "Business + Design", d: "M50 14 V86 M14 50 H86" },
  mark: {
    label: "Beazyn",
    d: "M28 10 V66 M28 66 a22 22 0 1 0 22 -22 a22 22 0 0 0 -22 22 M50 56 a10 10 0 1 0 0.01 0",
  },
  shirt: {
    label: "Apparel",
    d: "M36 14 L18 24 L8 44 L22 50 V88 H78 V50 L92 44 L82 24 L64 14 C60 24 40 24 36 14 Z",
  },
  printer: {
    label: "Print",
    d: "M28 38 V12 H72 V38 M28 70 H16 V38 H84 V70 H72 M28 56 H72 V90 H28 Z M38 68 H62 M38 78 H56 M72 46 h0.1",
  },
  phone: { label: "Apps", d: "M32 8 H68 V92 H32 Z M44 16 H56 M46 82 H54" },
  chat: { label: "Talk to us", d: "M12 18 H88 V66 H44 L26 84 V66 H12 Z M28 36 H72 M28 48 H58" },
  mail: { label: "Email", d: "M10 24 H90 V76 H10 Z M10 24 L50 54 L90 24" },
  bulb: {
    label: "Ideas",
    d: "M50 10 a26 26 0 0 0 -15 47 V68 H65 V57 a26 26 0 0 0 -15 -47 Z M40 78 H60 M43 88 H57 M50 68 V44 L42 36 M50 44 L58 36",
  },
  megaphone: {
    label: "Campaigns",
    d: "M12 42 H28 L70 20 V80 L28 58 H12 Z M28 58 L34 84 H44 L40 60 M80 36 Q90 50 80 64",
  },
  eye: {
    label: "Seen",
    d: "M6 50 Q50 8 94 50 Q50 92 6 50 Z M36 50 a14 14 0 1 0 28 0 a14 14 0 1 0 -28 0",
  },
  // Seasonal (added to every set in season: snowflake at Christmas, spark at New Year; lib/season.ts)
  snowflake: {
    label: "Season’s greetings",
    d: "M50 8V92M13.6 29L86.4 71M13.6 71L86.4 29M40 14L50 24L60 14M40 86L50 76L60 86M15 42L28.5 38L25 24.5M85 58L71.5 62L75 75.5M15 58L28.5 62L25 75.5M85 42L71.5 38L75 24.5",
  },
  spark: {
    label: "Happy New Year",
    d: "M50 6V30M50 70V94M6 50H30M70 50H94M19 19L36 36M64 64L81 81M81 19L64 36M36 64L19 81M44 50a6 6 0 1 0 12 0a6 6 0 1 0 -12 0",
  },
  grid: { label: "Work", d: "M12 12 H44 V44 H12 Z M56 12 H88 V44 H56 Z M12 56 H44 V88 H12 Z M56 56 H88 V88 H56 Z" },
} as const;

export type MorphIcon = keyof typeof MORPH_ICONS;

/** The icons that tell each service's story, for its page. */
export const SERVICE_ICONS: Record<string, MorphIcon[]> = {
  brand: ["brand", "mark", "shirt"],
  digital: ["digital", "phone", "ai"],
  ai: ["ai", "chat", "bulb"],
  growth: ["growth", "megaphone", "eye"],
  make: ["make", "shirt", "printer"],
};
