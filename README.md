# beazyn.com

Brand and technology studio site for Beazyn. The brief, the decisions log and the phase plan live in [docs/BRIEF.md](docs/BRIEF.md).

## Run

```bash
cp .env.example .env.local     # fill in what you have; everything optional degrades gracefully
npm install
npm run dev                    # http://localhost:3000
```

Set `NEXT_PUBLIC_DEMO_CONTENT=1` locally to see every page with clearly badged sample content. Never set it in production.

## Content (Sanity)

- Studio: `/studio-admin` (needs `NEXT_PUBLIC_SANITY_PROJECT_ID`).
- First load: `npm run seed:import` imports settings, Beazify products and placeholder entries.
- Placeholders never show on the site. Open **Needs content** in the Studio, fill an entry in, switch off "This is a placeholder", publish.
- Webhook: `POST /api/revalidate` with projection `{_id, _type, "slug": slug.current}` and secret `SANITY_REVALIDATE_SECRET`. On publish it refreshes pages, re-indexes Signal and drafts missing TL;DRs.
- Schema changes: `npm run sanity:typegen` regenerates `lib/sanity/types.ts`.

## Signal (AI)

- Claude via the official Anthropic SDK: Opus 5.5 (brief builder, Brand Spark) and Haiku 5.5 (concierge, TL;DRs), with server-side refusal fallbacks on Opus.
- Without `ANTHROPIC_API_KEY`, every AI surface explains itself and offers the forms and email.
- Guardrails: zod on every input and tool call, rate limits (Upstash), Turnstile on Brand Spark, daily spend cap, anonymised logs, consent before first use.
- Before shipping prompt changes: `npm run eval:signal` (30 cases, needs a running server and a key; costs a few cents).

## Data

Run [supabase/schema.sql](supabase/schema.sql) in Supabase for leads, Brand Spark results, AI logs and usage. Row Level Security is on; only the server writes.

## Quality gates

| Command                                            | What it checks                                                                                                                              |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run check`                                    | TypeScript, ESLint, Prettier, Vitest                                                                                                        |
| `npm run test:e2e`                                 | Playwright at 360 / 375 / 768 / 1440: WCAG 2.2 AA on every template, flows, redirects, headers, keyboard, reduced motion, visual regression |
| `npm run build && npm run lhci`                    | Lighthouse mobile, 95+ on all four categories                                                                                               |
| `npx lhci collect --config=lighthouserc.full.json` | Lighthouse on every template                                                                                                                |

CI runs all of this on every pull request (`.github/workflows/ci.yml`).
