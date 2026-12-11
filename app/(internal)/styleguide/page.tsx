import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Accordion } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Chip";
import { Field } from "@/components/ui/Field";
import { TextLink } from "@/components/ui/TextLink";
import { Logo } from "@/components/brand/Logo";
import { AppTile, TileGradientDefs } from "@/components/os/AppTile";
import { Glyph } from "@/components/os/Glyph";
import { ListGroup, ListRow } from "@/components/os/ListRow";
import { StatusBar } from "@/components/os/StatusBar";
import { primaryNav, site } from "@/lib/site";
import { ChipDemo, OrbDemo, SegmentedDemo, SheetDemo } from "./Demos";

export const metadata: Metadata = {
  title: "Styleguide",
  robots: { index: false, follow: false },
};

/* -------------------------------------------------------------------------- */

const colors = [
  { token: "ink", hex: "#0B0B0C", cls: "bg-ink", note: "Dark background · text on light" },
  { token: "paper", hex: "#F4F1EA", cls: "bg-paper", note: "Light background · 18.2:1 on ink" },
  { token: "graphite", hex: "#1A1A1D", cls: "bg-graphite", note: "Cards and OS surfaces on dark" },
  { token: "stone", hex: "#8A8780", cls: "bg-stone", note: "Secondary text on dark · 5.49:1" },
  { token: "stone-deep", hex: "#67645D", cls: "bg-stone-deep", note: "Secondary text on paper · 5.23:1" },
  { token: "signal-amber", hex: "#FCAA1D", cls: "bg-signal-amber", note: "Gradient start · 10.2:1 on ink" },
  {
    token: "signal-magenta",
    hex: "#D51F76",
    cls: "bg-signal-magenta",
    note: "Brand magenta · large text on paper · 4.34:1",
  },
  {
    token: "signal-violet",
    hex: "#A7028A",
    cls: "bg-signal-violet",
    note: "Gradient end · accent, focus on paper · 6.17:1",
  },
  {
    token: "signal-magenta-bright",
    hex: "#F0559A",
    cls: "bg-signal-magenta-bright",
    note: "Magenta text, focus on dark · 6.06:1",
  },
];

const beazify = [
  { token: "beazify-cyan", hex: "#3A9FDD", cls: "bg-beazify-cyan" },
  { token: "beazify-magenta", hex: "#F2373A", cls: "bg-beazify-magenta" },
  { token: "beazify-yellow", hex: "#EBC12B", cls: "bg-beazify-yellow" },
  { token: "beazify-key", hex: "#111111", cls: "bg-beazify-key" },
];

const typeScale = [
  {
    name: "Display XL",
    cls: "text-display",
    spec: "clamp(3.5rem, 11vw, 12rem) / 0.9 / -0.04em",
    sample: "Screen and street.",
  },
  {
    name: "H1",
    cls: "text-h1",
    spec: "clamp(2.5rem, 6vw, 6rem) / 0.95",
    sample: "We design brands, build products and make them real.",
  },
  {
    name: "H2",
    cls: "text-h2",
    spec: "clamp(2rem, 4vw, 4rem) / 1",
    sample: "From idea to interface to object.",
  },
  {
    name: "H3",
    cls: "text-h3",
    spec: "clamp(1.5rem, 2.2vw, 2.25rem) / 1.1",
    sample: "Brand strategy and identity",
  },
  {
    name: "Lead",
    cls: "text-lead font-sans",
    spec: "clamp(1.1875rem, 1.4vw, 1.5rem) / 1.45",
    sample: site.tagline,
  },
  { name: "Body", cls: "text-body font-sans", spec: "1.0625rem / 1.6 · Geist", sample: site.description },
];

const spacing = [4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192];

const easings = [
  {
    name: "out-expo",
    value: "cubic-bezier(0.22, 1, 0.36, 1)",
    cls: "ease-out-expo",
    use: "Entrances, 600–900ms",
  },
  {
    name: "in-out",
    value: "cubic-bezier(0.65, 0, 0.35, 1)",
    cls: "ease-in-out",
    use: "Loops, orb breathing",
  },
  {
    name: "spring",
    value: "linear() approximation",
    cls: "ease-spring",
    use: "OS press/release, segmented thumb",
  },
];

/* -------------------------------------------------------------------------- */

function Section({
  id,
  index,
  title,
  intro,
  children,
  paper,
}: {
  id: string;
  index: string;
  title: string;
  intro?: string;
  children: ReactNode;
  paper?: boolean;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={paper ? "theme-paper" : undefined}>
      <div className="grid-site gap-y-10 py-section">
        <header className="col-span-full flex flex-col gap-3 lg:col-span-4">
          <span className="label-mono text-muted">{index}</span>
          <h2 id={`${id}-h`} className="text-h2">
            {title}
          </h2>
          {intro && <p className="max-w-md text-muted">{intro}</p>}
        </header>
        <div className="col-span-full flex flex-col gap-12 lg:col-span-8">{children}</div>
      </div>
    </section>
  );
}

function Sub({ title, twin, children }: { title: string; twin?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-rule pb-3">
        <h3 className="label-mono text-fg">{title}</h3>
        {twin && <span className="label-mono text-muted">Desktop twin: {twin}</span>}
      </div>
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */

export default function StyleguidePage() {
  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <TileGradientDefs />

      {/* Intro */}
      <header className="grid-site gap-y-8 pt-[calc(var(--safe-top)+4rem)] pb-16 md:pt-32">
        <p className="col-span-full flex items-center gap-2 label-mono text-muted">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />
          Internal · Phase 1 · not indexed
        </p>
        <h1 className="col-span-full text-display">
          Signal <em className="text-signal not-italic">system</em>
        </h1>
        <p className="col-span-full max-w-2xl text-lead text-muted lg:col-span-7">
          One system, two postures. Desktop is editorial: Swiss grid, square blocks, huge type. Phones get the
          OS posture: rounded surfaces, a dock, sheets and tactile press states. Same tokens, same type, same
          order.
        </p>
        <nav
          aria-label="Styleguide sections"
          className="col-span-full flex flex-wrap gap-x-6 gap-y-2 text-small"
        >
          {[
            ["logo", "Logo"],
            ["color", "Color"],
            ["type", "Type"],
            ["grid", "Grid"],
            ["motion", "Motion"],
            ["actions", "Actions"],
            ["forms", "Forms"],
            ["disclosure", "Disclosure"],
            ["os", "Signal OS"],
          ].map(([id, label]) => (
            <TextLink key={id} href={`#${id}`}>
              {label}
            </TextLink>
          ))}
        </nav>
      </header>

      {/* Logo */}
      <Section
        id="logo"
        index="00"
        title="Logo"
        intro="Vectorised from the 2026 logo file. The script wordmark follows the text color, so one component works on ink and paper."
      >
        <Sub title="Lockup">
          <div className="grid gap-(--gutter) md:grid-cols-2">
            <div className="grid aspect-[16/9] min-w-0 place-items-center rounded-surface bg-ink p-10 text-paper ring-1 ring-rule ring-inset">
              <Logo className="h-auto w-full max-w-72 min-w-0" />
            </div>
            <div className="theme-paper grid aspect-[16/9] min-w-0 place-items-center rounded-surface p-10">
              <Logo on="light" className="h-auto w-full max-w-72 min-w-0" />
            </div>
          </div>
        </Sub>
        <Sub title="Mark and single color">
          <ul className="grid grid-cols-2 gap-(--gutter) md:grid-cols-4">
            <li className="grid aspect-square place-items-center rounded-surface bg-surface p-8">
              <Logo variant="mark" className="h-full max-h-28 w-auto" />
            </li>
            <li className="theme-paper grid aspect-square place-items-center rounded-surface p-8">
              <Logo variant="mark" className="h-full max-h-28 w-auto" />
            </li>
            <li className="grid aspect-square place-items-center rounded-surface bg-surface p-8 text-paper">
              <Logo variant="mark-mono" className="h-full max-h-28 w-auto" />
            </li>
            <li className="grid aspect-square place-items-center rounded-surface bg-signal p-8 text-paper">
              <Logo variant="mono" className="h-auto w-full" />
            </li>
          </ul>
        </Sub>
        <Sub title="Rules">
          <ul className="grid gap-3 text-muted md:grid-cols-2">
            <li>Minimum size: lockup 24px tall on screen, mark 16px.</li>
            <li>Clear space: the width of one stem of the b on every side.</li>
            <li>Use the mono lockup on photos and on the signal gradient.</li>
            <li>Never recolor the mark gradient, stretch it or add effects.</li>
          </ul>
          <p className="text-small text-muted">
            Downloads: <TextLink href="/brand/beazyn-logo-color.svg">color SVG</TextLink>,{" "}
            <TextLink href="/brand/beazyn-logo-white.svg">white SVG</TextLink>,{" "}
            <TextLink href="/brand/beazyn-mark.svg">mark SVG</TextLink>
          </p>
        </Sub>
      </Section>

      {/* Color */}
      <Section
        id="color"
        index="01"
        title="Color"
        intro="Black and paper, with heat used only for emphasis, interaction and the AI. Signal hues sampled from the logo mark."
      >
        <Sub title="Core">
          <ul className="grid grid-cols-2 gap-x-(--gutter) gap-y-8 md:grid-cols-4">
            {colors.map((c) => (
              <li key={c.token} className="flex flex-col gap-3">
                <span className={`block aspect-[4/3] rounded-surface ring-1 ring-rule ring-inset ${c.cls}`} />
                <span className="flex flex-col gap-1">
                  <code className="font-mono text-small text-fg">{c.token}</code>
                  <span className="label-mono text-muted">{c.hex}</span>
                  <span className="text-small text-muted">{c.note}</span>
                </span>
              </li>
            ))}
          </ul>
        </Sub>
        <Sub title="Signal gradient · 100deg">
          <div className="flex aspect-[3/1] items-end rounded-surface bg-signal p-6 md:aspect-[5/1]">
            <span className="label-mono text-paper">AI orb · cursor · active states · key words</span>
          </div>
          <p className="text-h2">
            Built for the <em className="text-signal not-italic">screen</em> and the street.
          </p>
        </Sub>
        <Sub title="Beazify · contained modules only">
          <div className="rounded-card bg-beazify-mist p-6 text-beazify-ink md:p-8">
            <p className="label-mono">Make, powered by Beazify</p>
            <p className="mt-3 max-w-xl text-lead">{site.beazify.oneLiner}</p>
            <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-3">
              {beazify.map((b) => (
                <li key={b.token} className="flex items-center gap-2">
                  <span className={`size-6 rounded-full ${b.cls}`} />
                  <span className="label-mono">{b.hex}</span>
                </li>
              ))}
            </ul>
          </div>
        </Sub>
      </Section>

      {/* Type */}
      <Section
        id="type"
        index="02"
        paper
        title="Type"
        intro="Inter Tight for display (400/500, size does the work), Instrument Serif italic for one or two words, Geist for reading, Geist Mono for labels."
      >
        <ul className="flex flex-col">
          {typeScale.map((t) => (
            <li key={t.name} className="flex flex-col gap-3 border-b border-rule py-8 first:pt-0">
              <span className="flex justify-between gap-4 label-mono text-muted">
                <span>{t.name}</span>
                <span className="hidden sm:inline">{t.spec}</span>
              </span>
              <p
                className={`${t.cls} font-display font-medium`}
                style={
                  t.cls.includes("font-sans")
                    ? { fontFamily: "var(--font-sans)", fontWeight: 400 }
                    : undefined
                }
              >
                {t.sample}
              </p>
            </li>
          ))}
          <li className="flex flex-col gap-3 py-8">
            <span className="label-mono text-muted">Label · Geist Mono 12px / 0.08em / uppercase</span>
            <p className="label-mono">Brand · Web · AI · Lagos → Worldwide</p>
          </li>
        </ul>
      </Section>

      {/* Grid */}
      <Section
        id="grid"
        index="03"
        title="Grid and spacing"
        intro="4 columns at 375px with 20px margins, 6 on tablet, 12 on desktop up to 1600px with 32px gutters."
      >
        <Sub title="Columns (resize to see 4 → 6 → 12)">
          <div aria-hidden="true" className="grid grid-cols-4 gap-(--gutter) md:grid-cols-6 lg:grid-cols-12">
            {Array.from({ length: 12 }, (_, i) => (
              <span
                key={i}
                className={`h-28 rounded-[4px] bg-signal-magenta/20 ring-1 ring-signal-magenta-bright/40 ring-inset ${i >= 4 ? "hidden md:block" : ""} ${i >= 6 ? "md:hidden lg:block" : ""}`}
              />
            ))}
          </div>
        </Sub>
        <Sub title="Spacing scale">
          <ul className="flex flex-col gap-2">
            {spacing.map((s) => (
              <li key={s} className="flex items-center gap-4">
                <span className="w-10 text-right label-mono text-muted">{s}</span>
                <span className="h-3 rounded-pill bg-signal" style={{ width: `min(${s}px, 100%)` }} />
              </li>
            ))}
          </ul>
        </Sub>
        <Sub title="Radius">
          <ul className="grid grid-cols-2 gap-(--gutter) md:grid-cols-4">
            {[
              ["0", "Editorial blocks", "rounded-none"],
              ["999px", "Pills, tags", "rounded-pill"],
              ["20px", "Cards, AI panel", "rounded-card"],
              ["24px → 0", "OS surface (responsive)", "rounded-surface"],
            ].map(([v, use, cls]) => (
              <li key={v} className="flex flex-col gap-2">
                <span className={`block h-24 border border-rule bg-surface ${cls}`} />
                <span className="label-mono text-fg">{v}</span>
                <span className="text-small text-muted">{use}</span>
              </li>
            ))}
          </ul>
        </Sub>
      </Section>

      {/* Motion */}
      <Section
        id="motion"
        index="04"
        paper
        title="Motion"
        intro="Hover or focus a track to play it. Under reduced motion every track snaps; nothing slides or springs."
      >
        <ul className="flex flex-col gap-6">
          {easings.map((e) => (
            <li key={e.name}>
              <button type="button" className="group w-full text-left">
                <span className="flex flex-wrap justify-between gap-2">
                  <span className="label-mono text-fg">{e.name}</span>
                  <span className="label-mono text-muted">{e.use}</span>
                </span>
                <span className="mt-3 block h-12 rounded-pill bg-surface p-1.5 ring-1 ring-rule">
                  <span className="@container block">
                    <span
                      className={`block size-9 rounded-pill bg-signal transition-transform duration-[900ms] ${e.cls} group-hover:translate-x-[calc(100cqw-100%)] group-focus-visible:translate-x-[calc(100cqw-100%)]`}
                    />
                  </span>
                </span>
                <code className="mt-2 block font-mono text-small text-muted">{e.value}</code>
              </button>
            </li>
          ))}
        </ul>
      </Section>

      {/* Actions */}
      <Section
        id="actions"
        index="05"
        title="Actions"
        intro="Pills for actions, underlines for inline links, chips for filters. Every target is at least 44×44px."
      >
        <Sub title="Buttons">
          <div className="flex flex-wrap items-center gap-3">
            <Button href="/start">Start a project</Button>
            <Button href="/work" variant="ghost">
              See the work
            </Button>
            <Button variant="solid" size="lg">
              Send brief
            </Button>
            <Button variant="ghost" disabled>
              Disabled
            </Button>
          </div>
          <div className="theme-paper flex flex-wrap items-center gap-3 rounded-surface p-6">
            <Button href="/start">Start a project</Button>
            <Button href="/work" variant="ghost">
              See the work
            </Button>
            <Button variant="solid">Send brief</Button>
          </div>
        </Sub>
        <Sub title="Text links">
          <p className="max-w-xl text-lead">
            Read the <TextLink href="/work">case studies</TextLink>, email{" "}
            <TextLink href={`mailto:${site.email}`}>{site.email}</TextLink> or order print directly on{" "}
            <TextLink href={`${site.beazify.url}/?utm_source=beazyn&utm_medium=referral&utm_campaign=make`}>
              Beazify
            </TextLink>
            .
          </p>
        </Sub>
        <Sub title="Filter chips + tags" twin="wrapped chip row">
          <ChipDemo />
          <div className="flex flex-wrap gap-2">
            <Tag>Fintech</Tag>
            <Tag>Lagos</Tag>
            <Tag>2026</Tag>
          </div>
        </Sub>
      </Section>

      {/* Forms */}
      <Section
        id="forms"
        index="06"
        paper
        title="Forms"
        intro="Floating labels, validation on blur, errors announced to screen readers. Try leaving a required field empty."
      >
        <form noValidate className="grid gap-x-(--gutter) md:grid-cols-2" aria-label="Field examples">
          <Field label="Your name" name="name" required autoComplete="name" />
          <Field
            label="Work email"
            name="email"
            type="email"
            required
            autoComplete="email"
            inputMode="email"
          />
          <Field
            label="Company website"
            name="website"
            type="url"
            inputMode="url"
            hint="So we can look before we talk."
          />
          <Field label="Phone or WhatsApp" name="phone" type="tel" inputMode="tel" autoComplete="tel" />
          <Field label="What are you building?" name="brief" multiline required className="md:col-span-2" />
        </form>
      </Section>

      {/* Disclosure */}
      <Section
        id="disclosure"
        index="07"
        title="Disclosure"
        intro="Native details elements: work without JavaScript, open with Enter or Space, animate where the browser supports it."
      >
        <Accordion
          exclusive
          name="services-demo"
          items={[
            {
              id: "brand",
              meta: "01",
              title: "Brand",
              content: "Strategy, naming, identity systems and guidelines.",
            },
            {
              id: "digital",
              meta: "02",
              title: "Digital",
              content: "Websites, apps and product design, engineered in-house.",
            },
            {
              id: "ai",
              meta: "03",
              title: "AI",
              content: "AI products, assistants and automation built on your own content.",
            },
            {
              id: "growth",
              meta: "04",
              title: "Growth",
              content: "Campaigns, content and performance marketing.",
            },
            {
              id: "make",
              meta: "05",
              title: "Make, with Beazify",
              content: "Print, merchandise and corporate gifting, produced by our sister company.",
            },
          ]}
        />
      </Section>

      {/* Signal OS */}
      <Section
        id="os"
        index="08"
        title="Signal OS"
        intro="The phone posture. Structure and behaviour borrowed from mobile operating systems, never fake device chrome. Each piece names its desktop twin."
      >
        <Sub title="Status bar" twin="editorial nav">
          <div className="overflow-hidden rounded-surface ring-1 ring-rule md:rounded-card">
            <StatusBar />
          </div>
        </Sub>

        <Sub title="Home screen" twin="full-screen typographic menu">
          <div className="rounded-surface bg-surface p-5 md:max-w-sm md:rounded-card">
            <ul className="grid grid-cols-4 gap-x-3 gap-y-5">
              {primaryNav.map((n) => (
                <li key={n.href}>
                  <AppTile
                    href={n.href}
                    label={n.label}
                    glyph={n.glyph}
                    variant={n.glyph === "make" ? "beazify" : "signal"}
                  />
                </li>
              ))}
              <li>
                <AppTile href="/contact" label="Contact" glyph="contact" />
              </li>
              <li>
                <AppTile href="/start" label="New project" glyph="start" />
              </li>
            </ul>
          </div>
        </Sub>

        <Sub title="Dock + sheet" twin="floating CTA + side panel">
          <p className="text-small text-muted">
            Tap Ask Signal. On a phone the sheet rises from the bottom and drags down to close; on desktop it
            becomes a side panel.
          </p>
          <SheetDemo />
        </Sub>

        <Sub title="Segmented control" twin="Grid / List toggle">
          <SegmentedDemo />
        </Sub>

        <Sub title="Grouped list" twin="ruled editorial rows">
          <div className="flex flex-col gap-8 md:max-w-xl">
            <ListGroup label="Reach the studio">
              <ListRow
                href={`mailto:${site.email}`}
                title="Email"
                detail={site.email}
                leading={<Glyph name="contact" className="size-5" />}
              />
              <ListRow
                href={site.phones[0].href}
                title="Call"
                detail={site.phones[0].display}
                leading={<Glyph name="phone" className="size-5" />}
              />
            </ListGroup>
            <ListGroup label="Elsewhere">
              {site.socials.map((s) => (
                <ListRow key={s.name} href={s.href} title={s.name} external />
              ))}
            </ListGroup>
          </div>
        </Sub>

        <Sub title="Signal orb">
          <OrbDemo />
        </Sub>
      </Section>
    </main>
  );
}
