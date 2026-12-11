import { BeazifyDots } from "@/components/layout/BeazifyDots";
import { SPARK_FONTS, type SparkDirection, type SparkResult } from "@/lib/ai/spark";
import { sparkFontVars } from "./fonts";

const ff = (id: SparkDirection["display"]) => `var(${SPARK_FONTS[id].cssVar}), ui-sans-serif, system-ui`;

/** Relative luminance contrast, to pick readable ink on a palette color. */
function inkOn(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const L = 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  return L > 0.35 ? "#0B0B0C" : "#F4F1EA";
}

/** Brand Spark output (server- and client-renderable): three directions + a merch preview. */
export function SparkResults({ result }: { result: SparkResult }) {
  const [a] = result.directions;
  return (
    <div className={`${sparkFontVars} flex flex-col gap-10`}>
      <p className="self-start rounded-pill border border-signal-amber/40 px-3 py-1.5 label-mono text-signal-amber">
        AI exploration, not finished design. Our designers take it from here.
      </p>
      <ul className="grid gap-4 lg:grid-cols-3">
        {result.directions.map((d, i) => (
          <li key={d.name} className="flex flex-col overflow-hidden rounded-card bg-surface">
            <div
              className="flex aspect-[4/3] flex-col justify-between p-5"
              style={{ background: d.palette[0], color: inkOn(d.palette[0]) }}
            >
              <span className="label-mono opacity-70">Direction {String.fromCharCode(65 + i)}</span>
              <span
                className="text-[clamp(2rem,5vw,3.25rem)] leading-none"
                style={{ fontFamily: ff(d.display) }}
              >
                {result.input.name}
              </span>
              <span className="text-small" style={{ fontFamily: ff(d.body) }}>
                {d.tagline}
              </span>
            </div>
            <ul className="grid grid-cols-5" aria-label={`${d.name} palette`}>
              {d.palette.map((c) => (
                <li key={c} className="flex h-16 items-end p-1.5" style={{ background: c, color: inkOn(c) }}>
                  <span className="font-mono text-[0.6rem] uppercase">{c}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-1 flex-col gap-3 p-5">
              <h3 className="text-h3">{d.name}</h3>
              <p className="text-body text-muted">{d.concept}</p>
              <p className="mt-auto text-small text-muted">
                Type:{" "}
                <span style={{ fontFamily: ff(d.display) }} className="text-fg">
                  {SPARK_FONTS[d.display].label}
                </span>{" "}
                with{" "}
                <span style={{ fontFamily: ff(d.body) }} className="text-fg">
                  {SPARK_FONTS[d.body].label}
                </span>
              </p>
            </div>
          </li>
        ))}
      </ul>

      {a && (
        <div className="grid items-center gap-6 rounded-card bg-beazify-mist p-5 text-beazify-ink md:grid-cols-2 md:p-10">
          <div
            className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[18px] bg-white"
            aria-label={`${result.input.name} in direction A on a tee and tote`}
            role="img"
          >
            <svg
              viewBox="0 0 400 420"
              className="absolute left-[8%] w-[50%] drop-shadow-xl"
              aria-hidden="true"
            >
              <path
                d="M120 20 50 60 10 150l60 25 20-40v265h220V135l20 40 60-25-40-90-70-40c-10 25-40 40-80 40s-70-15-80-40z"
                fill={a.palette[0]}
              />
              <text
                x="200"
                y="225"
                textAnchor="middle"
                fontSize="34"
                fill={a.palette[2] ?? inkOn(a.palette[0])}
                style={{ fontFamily: ff(a.display) }}
              >
                {result.input.name.slice(0, 14)}
              </text>
            </svg>
            <div
              className="absolute right-[8%] bottom-[10%] flex aspect-[5/6] w-[34%] rotate-[4deg] items-center justify-center p-3 shadow-xl"
              style={{ background: a.palette[1] }}
              aria-hidden="true"
            >
              <span
                className="text-center text-[clamp(0.9rem,2vw,1.4rem)] leading-tight"
                style={{ fontFamily: ff(a.display), color: inkOn(a.palette[1]) }}
              >
                {result.input.name}
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <p className="flex items-center gap-2 label-mono">
              Made real by Beazify <BeazifyDots />
            </p>
            <p className="text-h3">See it on things people hold.</p>
            <p className="text-body text-beazify-ink/70">
              Tees, totes, cards and gift boxes, printed by our sister company once the direction is designed
              properly.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
