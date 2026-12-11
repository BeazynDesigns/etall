import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageTransition } from "@/components/motion/PageTransition";
import { buildIndex, search } from "@/lib/search";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

async function Results({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const results = q ? search(await buildIndex(), q) : [];
  return (
    <>
      <form action="/search" className="flex gap-3" role="search">
        <label htmlFor="q" className="sr-only">
          Search the site
        </label>
        <input
          id="q"
          name="q"
          defaultValue={q}
          placeholder="Search work, services, insights…"
          className="h-14 min-w-0 flex-1 rounded-pill border border-rule bg-bg px-6 text-body placeholder:text-muted focus:border-focus focus:outline-none"
        />
        <button className="h-14 pressable rounded-pill bg-fg px-7 text-body text-bg">Search</button>
      </form>
      {q && (
        <p className="mt-8 label-mono text-muted" aria-live="polite">
          {results.length} {results.length === 1 ? "result" : "results"} for “{q}”
        </p>
      )}
      <ul className="mt-4 border-t border-rule">
        {results.map((r) => (
          <li key={r.href} className="border-b border-rule">
            <Link href={r.href} className="group flex items-baseline justify-between gap-4 py-5">
              <span className="text-lead group-hover:text-accent">{r.title}</span>
              <span className="shrink-0 label-mono text-muted">{r.kind}</span>
            </Link>
          </li>
        ))}
      </ul>
      {q && !results.length && (
        <p className="mt-6 text-body text-muted">
          Nothing yet. Try “brand”, “AI” or “merch”, or{" "}
          <Link href="/contact" className="text-fg underline">
            ask us directly
          </Link>
          .
        </p>
      )}
    </>
  );
}

export default function SearchPage(props: PageProps<"/search">) {
  return (
    <PageTransition>
      <section className="container-site max-w-4xl pt-[calc(var(--safe-top)+7rem)] pb-section md:pt-40">
        <h1 className="mb-10 text-h1">Search</h1>
        <Suspense fallback={<div className="h-14 rounded-pill border border-rule" />}>
          <Results searchParams={props.searchParams as Promise<{ q?: string }>} />
        </Suspense>
      </section>
    </PageTransition>
  );
}
