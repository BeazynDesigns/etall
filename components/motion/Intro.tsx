import { MARK, MARK_GRADIENT, MARK_VIEWBOX } from "@/lib/brand/logo-paths";

/** Runs during HTML parsing, before first paint: skip on repeat visits and under reduced motion. */
const GATE = `(function(){var e=document.currentScript&&document.currentScript.previousElementSibling;if(!e)return;try{if(matchMedia("(prefers-reduced-motion: reduce)").matches||sessionStorage.getItem("bz-intro")){e.setAttribute("data-skip","")}else{sessionStorage.setItem("bz-intro","1")}}catch(_){e.setAttribute("data-skip","")}})()`;

/**
 * Signature intro (home, first visit per session). The "b" mark draws itself in the signal
 * gradient, fills, then becomes a portal that opens onto the hero. Pure CSS (see .intro in
 * globals.css); the only script is the gate above. Decorative, never blocks input.
 */
export function Intro() {
  return (
    <>
      <div className="intro" aria-hidden="true" suppressHydrationWarning>
        <span className="intro-glow" />
        <svg viewBox={MARK_VIEWBOX} className="intro-mark" focusable="false">
          <defs>
            <linearGradient id="intro-g" x1="0" y1="0" x2="0" y2="1">
              {MARK_GRADIENT.map(([o, c]) => (
                <stop key={o} offset={o} stopColor={c} />
              ))}
            </linearGradient>
          </defs>
          <path d={MARK} className="intro-fill" fill="url(#intro-g)" />
          <path
            d={MARK}
            className="intro-stroke"
            fill="none"
            stroke="url(#intro-g)"
            strokeWidth="5"
            pathLength={1}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
      <script dangerouslySetInnerHTML={{ __html: GATE }} />
    </>
  );
}
