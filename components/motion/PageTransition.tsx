import { ViewTransition, type ReactNode } from "react";

/**
 * Route transition (brief §4.5). Wrap each page's content; layouts persist, so this
 * can't live in the layout. CSS in styles/globals.css picks the posture:
 * signal-gradient wipe on desktop, push/pop slide on phones (Addendum A).
 * Links tagged transitionTypes={["nav-back"]} play the reverse.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      enter={{ "nav-back": "page-back", default: "page" }}
      exit={{ "nav-back": "page-back", default: "page" }}
      default="none"
    >
      <div>{children}</div>
    </ViewTransition>
  );
}
