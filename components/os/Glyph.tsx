import type { ReactNode } from "react";

export type GlyphName = "work" | "services" | "studio" | "insights" | "make" | "contact" | "start" | "phone";

/** Line glyphs for app tiles. 24px grid, 1.5 stroke, round caps. */
const paths: Record<GlyphName, ReactNode> = {
  work: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </>
  ),
  services: (
    <>
      <path d="M4 6.5h16M4 12h16M4 17.5h10" />
      <circle cx="18.5" cy="17.5" r="1.5" />
    </>
  ),
  studio: (
    <>
      <circle cx="9" cy="9" r="3" />
      <circle cx="16.5" cy="10" r="2.5" />
      <path d="M3.5 19.5c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5M14.5 15c2.6-.6 5.2.8 6 4.5" />
    </>
  ),
  insights: (
    <>
      <path d="M5 3.5h10.5l3.5 3.5v13.5H5z" />
      <path d="M8.5 11h7M8.5 14.5h7M8.5 18h4" />
    </>
  ),
  make: (
    <>
      <path d="M8 3.5 4 6v4l2.5-.5v11h11v-11L20 10V6l-4-2.5c-.5 1.5-2 2.5-4 2.5s-3.5-1-4-2.5z" />
    </>
  ),
  contact: (
    <>
      <path d="M4.5 6.5h15v11h-15z" />
      <path d="m4.5 7 7.5 6 7.5-6" />
    </>
  ),
  phone: (
    <path d="M6.5 3.5h3l1.5 4-2 1.5a10 10 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16.5 16.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2z" />
  ),
  start: (
    <>
      <path d="M12 4.5v15M4.5 12h15" />
    </>
  ),
};

export function Glyph({ name, className }: { name: GlyphName; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {paths[name]}
    </svg>
  );
}
