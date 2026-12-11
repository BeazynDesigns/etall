import { Marquee } from "@/components/motion/Marquee";
import type { ClientLogo } from "@/lib/content/types";

/**
 * "Trusted by": client names drifting past in a faded strip (edges dissolve into the page).
 * Grey, not lighter, so every name still reads at AA contrast; each one darkens on hover.
 * The Marquee pauses on hover/focus, has a pause button, and is a static row under reduced motion.
 */
export function ClientStrip({ clients }: { clients: ClientLogo[] }) {
  if (!clients.length) return null;
  return (
    <section aria-labelledby="trusted" className="client-strip border-b border-rule py-10 md:py-14">
      <div className="container-site">
        <h2 id="trusted" className="label-mono text-muted">
          Trusted by
        </h2>
        <Marquee label="Clients" duration={55} className="mt-6 md:mt-8">
          {clients.map((c) => (
            <li
              key={c.name}
              className="text-lead font-semibold tracking-[-0.01em] whitespace-nowrap text-muted transition-colors duration-500 hover:text-fg md:text-h3"
            >
              {c.name}
            </li>
          ))}
        </Marquee>
      </div>
    </section>
  );
}
