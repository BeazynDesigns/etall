import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { SignalOrb } from "@/components/os/SignalOrb";
import { SkipLink } from "@/components/ui/SkipLink";

/** On-brand 404 (brief §5.9): the signal ribbon has lost the thread; search + two ways out. */
export default function NotFound() {
  return (
    <>
      <SkipLink />
      <main
        id="main"
        tabIndex={-1}
        className="theme-ink relative isolate min-h-svh overflow-hidden outline-none"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 1600 1000"
          preserveAspectRatio="xMidYMid slice"
          className="lost-ribbon absolute inset-0 -z-10 size-full opacity-50"
        >
          <defs>
            <linearGradient id="lost" x1="0" x2="1">
              <stop offset="0" stopColor="#FCAA1D" />
              <stop offset=".55" stopColor="#D51F76" />
              <stop offset="1" stopColor="#A7028A" />
            </linearGradient>
            <filter id="lost-blur">
              <feGaussianBlur stdDeviation="10" />
            </filter>
          </defs>
          <g filter="url(#lost-blur)" fill="none" stroke="url(#lost)" strokeLinecap="round">
            <path
              d="M-100 620 C 200 520, 380 700, 620 600 S 760 380, 700 330 S 540 300, 600 420"
              strokeWidth="46"
            />
            <path
              d="M1700 380 C 1400 460, 1260 300, 1060 420 S 980 700, 1080 720"
              strokeWidth="30"
              opacity=".6"
            />
          </g>
          <circle cx="600" cy="420" r="10" fill="#F4F1EA" />
        </svg>
        <div className="grid-site min-h-svh content-center gap-y-8 py-24">
          <Link href="/" aria-label="Beazyn, home" className="col-span-full w-fit">
            <Logo className="h-9 w-auto" decorative />
          </Link>
          <p className="col-span-full flex items-center gap-3 label-mono text-muted">
            <SignalOrb size={18} state="listening" /> 404 · Signal lost
          </p>
          <h1 className="col-span-full text-display">
            Lost the <em className="text-signal not-italic">thread.</em>
          </h1>
          <p className="col-span-full max-w-xl text-lead text-muted">
            This page moved or never existed. The old site&apos;s pages now live somewhere better.
          </p>
          <form action="/search" role="search" className="col-span-full flex max-w-xl gap-3">
            <label htmlFor="lost-q" className="sr-only">
              Search the site
            </label>
            <input
              id="lost-q"
              name="q"
              placeholder="Search the site"
              className="h-14 min-w-0 flex-1 rounded-pill border border-rule bg-ink/60 px-6 text-body text-paper backdrop-blur placeholder:text-stone focus:border-focus focus:outline-none"
            />
            <button className="h-14 pressable rounded-pill bg-paper px-6 text-body text-ink">Search</button>
          </form>
          <div className="col-span-full flex flex-wrap gap-3">
            <Link
              href="/work"
              className="inline-flex h-14 pressable items-center rounded-pill border border-rule px-7 hover:border-paper"
            >
              See the work
            </Link>
            <Link
              href="/start"
              className="inline-flex h-14 pressable items-center rounded-pill px-7 border-signal"
            >
              Start a project
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
