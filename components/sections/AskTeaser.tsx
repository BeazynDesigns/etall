import { SignalOrb } from "@/components/os/SignalOrb";
import { START_HREF } from "@/lib/site";

/**
 * "Tell us what you're building" (brief §5.1). A plain GET form, so it works before
 * JavaScript loads: the text arrives at /start as ?q= and seeds the brief builder.
 */
export function AskTeaser() {
  return (
    <section aria-labelledby="ask" className="container-site py-section">
      <div className="relative overflow-hidden rounded-card bg-surface p-6 md:p-12 lg:p-16">
        <div
          aria-hidden="true"
          className="absolute -top-1/2 -right-1/4 size-[60vw] rounded-full bg-signal opacity-20 blur-3xl"
        />
        <div className="relative flex flex-col gap-8">
          <p className="flex items-center gap-3 label-mono text-muted">
            <SignalOrb size={20} /> Signal · studio assistant
          </p>
          <h2 id="ask" className="max-w-3xl text-h2">
            Tell us what you&apos;re <em className="text-muted not-italic">building.</em>
          </h2>
          <form action={START_HREF} method="get" className="flex flex-col gap-3 md:flex-row">
            <label htmlFor="ask-q" className="sr-only">
              Describe your project
            </label>
            <input
              id="ask-q"
              name="q"
              required
              maxLength={500}
              autoComplete="off"
              placeholder="A new brand and website for our fintech launch in March…"
              className="h-14 min-w-0 flex-1 rounded-pill border border-rule bg-bg px-6 text-body text-fg placeholder:text-muted focus:border-focus focus:outline-none md:h-16"
            />
            <button
              type="submit"
              className="h-14 pressable rounded-pill bg-fg px-8 text-body font-medium text-bg md:h-16"
            >
              Start my brief
            </button>
          </form>
          <p className="text-small text-muted">
            Signal turns this into a project brief in about three minutes. A person reads every one.
          </p>
        </div>
      </div>
    </section>
  );
}
