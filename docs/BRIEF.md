# beazyn.com rebuild brief

Single source of truth for rebuilding beazyn.com as a US-standard brand and technology agency site, built to the craft bar Awwwards judges reward (Design 40%, Usability 30%, Creativity 20%, Content 10%).

Addenda at the end (A: mobile OS, B: decisions log) extend this brief and take precedence where they are more specific.

---

## 0. How to use this brief

Build phase by phase (Section 12). At the end of each phase: stop, summarise what was built, list what the client must supply (copy, images, API keys), and wait.

Rules:

- Next.js (App Router, latest stable), TypeScript strict, Tailwind CSS v4, Motion + GSAP ScrollTrigger + Lenis for motion, Sanity as CMS, Vercel AI SDK for AI features, deployed on Vercel.
- Mobile-first. Every component is designed for 375px first, then scales up.
- Respect `prefers-reduced-motion` everywhere.
- Lighthouse 95+ on all four scores; Core Web Vitals green (LCP < 2.0s, INP < 150ms, CLS < 0.05).
- WCAG 2.2 AA.
- No template code, no lorem ipsum, no placeholder links. Missing content becomes a clearly marked TODO in the CMS seed, never on the live page.

## 1. Goals, audience and success metrics

**Current state (audit, Dec 2026).** The live site is an unmodified purchased parallax theme: template meta description and Joomla keywords, lorem ipsum on About, a demo video from the theme seller's domain, a stock signage mockup as the hero, dead `#` links on the main CTA and socials, typos ("veiw"), a © 2021 footer, no case studies, testimonials, team, email or form. The rebuild replaces it entirely; nothing from the old codebase is reused.

Audit facts worth keeping (verified 3 Dec 2026):

- Old URLs to redirect: `/index.html`, `/about.html`, `/work.html`, `/project.html`, `/project-1.html` (Branding), `/project-2.html` (Digital Identity), `/project-4.html` (Content), `/contact.html`.
- Address on old site: Emina Crescent, Toyin Street, Ikeja, Lagos. Phones: 0704 444 8894, 0707 300 0029.
- Socials: instagram.com/beazyn, x.com/beazyn2 (twitter), facebook.com/beazyn.
- Old service groups: Branding (2D/3D design, UI/UX, merchandising), Digital Identity (web, app, social), Content (multimedia, corporate writing), Visibility (digital marketing, advertising).

**Business goals**

- Win US, UK and pan-African clients at international rates ($10k–$150k projects).
- Look and feel like a top-20 US studio (reference tier: Instrument, Ueno-era work, Locomotive, Basic/Dept, Work & Co, Pentagram digital).
- Beazyn is the strategy, brand and technology arm; Beazify is the physical production arm (branding materials, print, banners, flyers, merchandise, corporate gifting). One client relationship covers screen and product.
- Earn an Awwwards Site of the Day within 6 months of launch, plus CSS Design Awards and FWA.

**Primary audiences**

- Founders and marketing leads at funded startups (US, UK, Africa): need brand + product fast, judge by craft and case studies.
- Established African businesses going global: need repositioning, web platforms, campaigns.
- International brands entering Africa: need local insight plus US-grade execution.
- Talent and press: judge by culture, thinking and awards.

**Success metrics (first 6 months)**

| Metric | Target |
| --- | --- |
| Qualified project enquiries | 15+ per month |
| Enquiry-to-call rate | 40%+ |
| Avg. time on site | 2m 30s+ |
| Case study completion (scroll to results) | 50%+ |
| AI concierge conversations leading to a brief | 20%+ |
| Lighthouse (mobile) | 95+ all categories |
| Awwwards | Honourable Mention at launch, SOTD target |

## 2. Positioning, messaging and voice

**Positioning statement.** Beazyn is a brand and technology studio. We help ambitious companies design who they are, build what they ship and make what people hold, from strategy and identity to websites, apps, AI products and physical merchandise through our sister company Beazify.

**The one idea: From idea to interface to object.** No other agency on the client's shortlist takes a brand from strategy to a working product to a printed, wearable object under one roof. This is the spine of the site.

Hero headline options (A/B test later):

- "Brands built for the screen and the street."
- "We design brands, build products and make them real."
- "Strategy. Design. Technology. Things you can hold."

Sub-line: "A brand and technology studio from Lagos, working with ambitious teams across Africa, the US and Europe."

Primary CTA: "Start a project" (opens AI brief builder). Secondary CTA: "See the work".

**Proof pillars** (each needs real evidence on the site)

- Craft: case studies with process and outcome.
- Speed: "Brand sprint in 3 weeks. Launch-ready site in 8." (only if true).
- Range: identity, web, app, AI, campaigns, merchandise.
- Perspective: deep understanding of African markets, delivered to global standard.

**Voice and tone**

- Confident, plain, specific. Short sentences. No buzzword stacks ("synergy", "cutting-edge", "one-stop shop").
- Numbers instead of adjectives: "Cut checkout time 38%" beats "seamless experience".
- US English spelling throughout.
- Sentence case for headings. No all-caps paragraphs.
- Legal name in footer: Beazyn Agencies Limited. Public brand: Beazyn (never "Beazyn Inc" unless a US entity exists).

## 3. Sitemap and information architecture

Primary nav (max 5 items + CTA): Work · Services · Studio · Insights · Make (Beazify) · [Start a project]

```
/                    Home
/work                All case studies (filter: Brand, Web, App, AI, Campaign, Merch)
/work/[slug]         Case study
/services            Services overview
/services/brand      Brand strategy & identity
/services/digital    Web, app & product design + engineering
/services/ai         AI products & automation
/services/growth     Campaigns, content, performance marketing
/services/make       Print & merchandise (powered by Beazify)
/studio              About, team, values, process, careers
/studio/careers      Open roles
/insights            Articles, reports, Africa market notes
/insights/[slug]     Article
/make                Beazify bridge page (brand-to-merch)
/start               AI brief builder + booking (main conversion page)
/contact             Contact, offices, socials
/legal/privacy       Privacy policy (NDPR + GDPR + CCPA)
/legal/terms         Terms
/404                 Custom, on-brand 404
```

IA rules:

- Every page ends with a contextual next step. No dead ends.
- Case studies are the centre of gravity: service pages pull in relevant work; work pages link to the service used.
- ⌘K / Ctrl+K command palette (also opens the AI concierge).
- Footer: big "Let's build something" CTA, email, Lagos office, sitemap, socials (full names), newsletter, © current year auto-generated, link to beazify.com.

## 4. Design system

Built first as code (Tailwind v4 `@theme` tokens + a `/styleguide` route behind auth) before any pages.

### 4.1 Art direction

Concept: **"Signal"**. Beazyn's logo gradient (amber → magenta) becomes a living signal moving through a calm, editorial, mostly monochrome world. Black-and-paper base, huge type, generous whitespace; colour only for emphasis, interaction and the AI. Swiss editorial meets Lagos energy: restraint with moments of heat.

### 4.2 Colour tokens

| Token | Value | Use |
| --- | --- | --- |
| ink | #0B0B0C | Primary dark background, text on light |
| paper | #F4F1EA | Primary light background |
| graphite | #1A1A1D | Cards on dark |
| stone | #8A8780 | Secondary text on dark, rules |
| signal-amber | sampled from logo (see Addendum B) | Gradient start, highlights |
| signal-magenta | sampled from logo (see Addendum B) | Gradient end, CTAs, focus |
| signal (gradient) | linear 100deg amber → magenta | AI orb, cursor, active states, key words |
| beazify | from Beazify's brand | Only inside Make/Beazify modules |

Every text pairing passes WCAG AA (4.5:1 body, 3:1 large).

### 4.3 Typography

- Display: characterful grotesk (PP Neue Montreal / Neue Haas Grotesk Display, paid); free fallback Inter Tight or Geist. Weights 400/500; size does the work.
- Accent serif (italic, 1–2 words per headline): PP Editorial New, or free Instrument Serif.
- Body/UI: Inter or Geist 16–18px.
- Mono (labels, metadata, AI): Geist Mono, uppercase 11–12px, tracking 0.08em.
- Fluid scale: Display XL `clamp(3.5rem, 11vw, 12rem)` lh 0.9 tracking -0.04em; H1 `clamp(2.5rem, 6vw, 6rem)`; H2 `clamp(2rem, 4vw, 4rem)`; body 1.0625rem/1.6.
- Self-host with next/font; subset; `font-display: swap`.

### 4.4 Grid and spacing

- 12 columns desktop (max 1600px, 32px gutters), 6 tablet, 4 mobile (20px margins).
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192.
- Section rhythm: 128–192px desktop, 80–96px mobile.
- Radius: 0 for editorial blocks; 999px pills for buttons/tags; 20px for AI panel and cards.

### 4.5 Motion principles

- Easing: `cubic-bezier(0.22, 1, 0.36, 1)` for entrances; 600–900ms large, 200–300ms UI.
- Lenis smooth scroll; GSAP ScrollTrigger scroll reveals; Motion for component transitions.
- Headline reveal: line-by-line mask slide (never per-letter).
- Page transitions: View Transitions with a signal-gradient wipe; work thumbnail morphs into case-study hero.
- Custom cursor (desktop only): dot that grows into a label ("View", "Drag", "Play").
- One WebGL moment only: the home hero.
- Reduced motion: no smooth scroll, parallax or WebGL animation; simple fades only.

### 4.6 Core components

Button (primary gradient-border pill, secondary ghost, text link with animated underline) · Magnetic CTA · Nav (transparent → solid, hides on scroll down) · Full-screen menu · Work card (video on hover) · Case study blocks (hero, stat row, image pair, full-bleed video, quote, before/after, credits) · Marquee · Accordion · Tag/filter chips · Stat counter · Testimonial · Footer CTA · AI orb + panel · Command palette · Toast · Form fields (floating labels, inline validation).

## 5. Page-by-page specs

### 5.1 Home

Goal: in 5 seconds a visitor knows what Beazyn does, sees proof of craft, and has one obvious next step.

- Preloader: none, or under 800ms (logo mark draws in, first visit per session only). Never a percentage counter.
- Hero (100svh): display headline revealed line by line; sub-line; two CTAs. The one WebGL moment: a fluid "signal" ribbon in the gradient (R3F + custom shader) reacting to cursor/scroll, device tilt on mobile (with permission) or idle loop. Fallback: 6s compressed loop or static gradient.
- Showreel strip: muted 20–30s reel; "Play reel" expands to full screen with sound.
- Selected work (4–6): large alternating cards; hover plays a 3s loop; client, discipline tags, one result metric. "All work →".
- What we do: Brand, Digital, AI, Growth + "Make, with Beazify" in its own accent. Rows expand on hover/tap.
- Idea → Interface → Object: pinned GSAP section: strategy board → screens → printed tee/packaging from Beazify. Signature storytelling moment.
- Proof: client logo marquee, 3 counted-up stats, 2–3 testimonials with photo, name, title, company.
- AI teaser: "Tell us what you're building" input; typing opens the brief builder with text carried over.
- Insights: 3 latest articles.
- Footer CTA: giant "Let's build something", email, book-a-call.

### 5.2 Work index

- Grid (default) and List (rows with cursor-following image; thumbnails on mobile).
- Filter chips by discipline and industry, URL-synced (`/work?d=brand`).
- GSAP Flip on filter change.

### 5.3 Case study (most important template)

Full-bleed hero + title + client + year + disciplines → Snapshot row (Challenge · What we did · Result) → The challenge → Process (artefacts, sketches, moodboards) → The solution (alternating media, device mockups, motion, before/after) → Made with Beazify (if applicable) → Results (3–4 numbers + client quote) → Credits → Next project (shared-element transition). Reading progress bar; chapter dots (desktop).

### 5.4 Services

- Overview: 5 rows: promise, deliverables, typical timeline, "Engagements from $X".
- Detail: problem → included → process (Discover, Define, Design & Build, Launch & Grow) → relevant work → FAQs (FAQ schema) → Start a project prefilled with the service.

### 5.5 Studio

Opening statement + real team/space media · 3–4 values · team grid (consistent photos, candid on hover, name, role, LinkedIn) · process timeline · recognition · careers teaser.

### 5.6 Insights

Editorial layout, bylines, reading time, TOC, share links. Launch with 4–6 strong pieces. Newsletter capture.

### 5.7 Start a project (/start)

AI brief builder plus a classic option: short form + Cal.com embed + email. Never force the AI.

### 5.8 Contact

info@beazyn.com, phone with country code, WhatsApp, Lagos address with map link, socials with full names, press and careers emails, local time widget ("It's 5:43pm in Lagos").

### 5.9 404

Playful: the signal ribbon "lost", search field, links to Work and Start a project.

## 6. AI layer: "Signal", the Beazyn studio AI

The AI is part of the brand experience, shows capability, removes buying friction and always hands off to a human. It feels like a sharp studio producer, not a support bot. Visual: a small amber → magenta orb that breathes when idle, ripples when listening, streams colour while answering.

### 6.1 Studio concierge

- Opens from the orb (bottom-right desktop, bottom dock on mobile), ⌘K, or any "Ask Signal" prompt.
- RAG over the site's own CMS content only.
- Generative UI: case study cards, service cards, mini process timeline, "Book a call" card (Vercel AI SDK tool calls returning components).
- Citations on every factual answer. Context-aware of the current page.
- Starter chips: "What do you do?", "Show me fintech work", "How much does a brand identity cost?", "Can you also print our merch?"
- Optional push-to-talk voice mode with text always shown.

### 6.2 AI brief builder (/start)

Visitor describes the need → 4–6 adaptive follow-ups (company/stage, goals, audience, services, timeline, budget chips, references, physical products → Beazify) → live editable brief panel (sheet on mobile) → one-page brief with scope, services, timeline, relevant work. Actions: Book a call (Cal.com, prefilled), Email me this brief (PDF via Resend), Send to Beazyn. Stored as zod-validated JSON, lead-scored, pushed to CRM, high-score alerts to Samson. A standard short form is always available.

### 6.3 Brand Spark

Brand name + industry + three vibe words → three directions (name, concept line, rendered palette, rendered type pairing, sample tagline) + merch preview "Made real by Beazify". Labelled as AI exploration. CTA "Develop this direction with us". Shareable URL with next/og image.

### 6.4 Quieter AI touches

TL;DR stored at publish time · personalised work ordering · semantic search in the command palette.

### 6.5 Architecture

Vercel AI SDK streaming in `app/api/ai/*`. Frontier model for brief builder and Spark; small fast model for routing and summaries; provider swappable via env. Embeddings in Supabase pgvector or Upstash Vector; Sanity webhook re-indexes. Tools: searchContent, showCaseStudies, showService, updateBrief, estimateTimeline, bookCall, beazifyQuote. Session-only memory; brief stored on submit.

### 6.6 Guardrails, cost and trust

Beazyn-only scope; never invent clients, results or prices; published ranges only; "a strategist will confirm"; human handoff on request. Upstash rate limits; Turnstile before heavy generations; daily spend cap with form fallback. Retrieved content treated as data; zod-validated tools. Consent line before first message; NDPR + GDPR + CCPA. Anonymised logging (Langfuse/Helicone); 30-question eval in CI. Full keyboard support, ARIA live region, reduced-motion orb.

## 7. Beazify integration

Beazyn designs it; Beazify makes it. Beazify is the print-on-demand platform for branding materials, print, banners, flyers, signage, merchandise, apparel and corporate gifting, ordered on beazify.com. Endorsed-brand relationship: "Make, powered by Beazify".

### 7.1 Where Beazify appears

Nav item "Make" with a Beazify mark · Service row "Make, with Beazify" · `/services/make` (products, minimums, turnaround, quality, gallery, Design → Proof → Produce → Deliver) · `/make` bridge page with configurator teaser and two CTAs ("Bundle with a Beazyn project", "Order directly on Beazify →") · "Made with Beazify" block in case studies · footer "Sister company: Beazify" · Signal asks about physical products and calls beazifyQuote; Brand Spark shows a merch mockup.

### 7.2 Technical integration (phased)

- A (launch): deep links with `utm_source=beazyn&utm_medium=referral&utm_campaign=make` and a shared referral code.
- B: Beazify API (or shared Supabase tables): catalogue, price bands, lead submission, artwork upload, instant pricing for common items.
- C: shared design-to-print pipeline with brand kits pre-loaded on beazify.com.

### 7.3 Brand rules

Beazify modules use Beazify's own colours inside a contained card. Branded transition to beazify.com, same tab, "← Back to Beazyn" on Beazify's side. Shared GA4/PostHog with cross-domain tracking. Shared one-liner: "Beazify is the print-on-demand platform for branding, print, banners, flyers, merchandise and corporate gifting, from the team behind Beazyn."

### 7.4 Two paths to Beazify

"I have my artwork" → straight to beazify.com. "I need it designed" → Beazyn designs, files go to Beazify. Corporate gifting block (onboarding kits, end-of-year gifts, conference packs; bulk tiers; Nigeria-wide delivery; "Request a gifting quote"); Signal asks quantity, budget per gift, delivery date → beazifyQuote.

## 8. Mobile experience spec

Most first visits are on a phone. Mobile is designed first. Awwwards scores mobile separately. See also **Addendum A**, which defines the mobile experience as an app-like OS layer.

- Design at 375/390px first; test 360px and 430px. Display headline ~3.5–4rem, 2–4 words per line. Single column; images full-bleed; 20px text margins. svh/dvh units.
- Top bar: logo left, "Menu" right; full-screen menu with staggered reveal, socials and email at bottom.
- Sticky bottom pill (thumb zone): Start a project + Ask Signal orb; hides on scroll down, returns on scroll up.
- No hover-only content. Work cards autoplay at 60% in view (muted, playsinline), pause off-screen. Swipe for galleries and next case study. Tap targets ≥ 44×44px. AI panel is a keyboard-aware bottom sheet. Web Share API. Click-to-call, WhatsApp, email deep links.
- Budget: < 200KB JS initial (excluding lazy WebGL); LCP < 2.5s on mid-range Android over 4G. WebGL reduced on mobile, skipped on Save-Data or `deviceMemory < 4`. Video 720p H.264 + AV1 via Mux/Cloudinary with posters, never autoplay sound. next/image AVIF/WebP.
- PWA: manifest, theme colour, installable icon, offline page with contact details.

## 9. Content and copy plan

### 9.1 Launch checklist

4–6 full case studies (min 3; candidates: Beazify, Vintagehomesforall, 2–4 client projects) · 20–30s showreel · 5 service descriptions + 5 FAQs each · studio story (150–250 words), 3–4 values, 40-word bios + photos · 6–12 client logos (with permission), 3+ testimonials · 3 real headline stats · 4–6 Insights articles · privacy, terms, cookie policy.

### 9.2 Case study content model

| Field | Notes |
| --- | --- |
| title, slug, client, year | required |
| disciplines[] | Brand, Web, App, AI, Campaign, Merch |
| industry | filtering + personalisation |
| heroMedia | Mux video or image, with alt text |
| snapshot | challenge / what we did / result, one line each |
| challenge | rich text, 80–150 words |
| process[] | images + captions |
| solution[] | modular blocks: image, image pair, video, device mockup, before/after, quote |
| madeWithBeazify | optional product gallery + link |
| results[] | value + label |
| testimonial | quote, name, title, photo |
| credits[] | team member refs |
| tldr | AI-generated at publish, human-edited |
| seo | title, description, OG image |

### 9.3 Copy rules

Headlines say what changed for the client. Every claim backed by a number, quote or image. Human-written alt text. Proofread by a native US English editor.

## 10. Technical architecture

### 10.1 Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js App Router (latest stable), RSC, TypeScript strict |
| Styling | Tailwind CSS v4, tokens in `@theme`, CSS variables |
| Motion | Motion (UI), GSAP + ScrollTrigger + Flip (scroll), Lenis |
| 3D | React Three Fiber + drei, lazy, hero only |
| CMS | Sanity, embedded Studio at `/studio-admin`, live preview |
| AI | Vercel AI SDK; provider via env; Supabase pgvector or Upstash Vector |
| Data | Supabase |
| Forms/email | React Hook Form + zod; Resend + React Email |
| Booking | Cal.com |
| Media | Mux, Sanity image CDN or Cloudinary |
| Analytics | Vercel Analytics + Speed Insights, PostHog |
| Errors | Sentry |
| Hosting | Vercel |
| Testing | Playwright, Vitest, axe-core, Lighthouse CI |

### 10.2 Folder structure

```
app/
  (site)/            pages, layout (nav, footer, Lenis, cursor, AI orb), not-found
  api/ai/{chat,brief,spark}/route.ts, api/leads, api/revalidate
  og/[...slug]/route.tsx
  sitemap.ts, robots.ts, manifest.ts
components/{ui,motion,sections,work,ai,three,os}
lib/{sanity,ai,analytics,utils}
styles/globals.css
docs/BRIEF.md
```

### 10.3 Rendering

Static + on-demand revalidation from Sanity; streaming AI routes (Node runtime with DB tools); client components only where needed; Partial Prerendering (Cache Components) for small dynamic pieces.

### 10.4 Environment variables

See `.env.example`. Never commit `.env.local`.

## 11. Performance, SEO, accessibility, analytics, security

- **Performance:** Lighthouse mobile 95+ in CI; CWV green; lazy-load three.js, GSAP plugins, AI panel; preload hero font and LCP image only.
- **SEO:** per-page titles/descriptions from CMS; next/og; JSON-LD (Organization, LocalBusiness, Service, CreativeWork, Article, FAQPage, BreadcrumbList); sitemap, robots, canonicals; 301s from old `.html` URLs; target keywords ("brand and technology agency", "branding agency Lagos", "web design agency Nigeria", "African digital agency", "AI product studio"); `llms.txt`.
- **Accessibility:** semantic HTML, one H1, real text headings; visible signal focus ring, skip link, keyboard nav, focus traps; captions and pause controls; axe-core in CI; VoiceOver/TalkBack passes.
- **Analytics:** PostHog events `cta_start_project, ai_open, ai_message, brief_completed, call_booked, spark_generated, beazify_click, case_study_complete, reel_play`; funnel Home → Work → Start → Brief → Call; privacy-first consent banner.
- **Security:** CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy; zod, rate limits, Turnstile on forms/AI; Renovate; Sentry; uptime monitoring.

## 12. Build phases

1. **Foundation:** scaffold, tokens, fonts, Lenis, base layout, `/styleguide` with core UI, ESLint/Prettier/Vitest/Playwright/Lighthouse CI.
2. **CMS and content model:** Sanity at `/studio-admin`; schemas caseStudy, service, teamMember, testimonial, client, article, faq, siteSettings, beazifyProduct; TODO seed; GROQ + types; revalidation webhook.
3. **Layout, navigation and motion system:** nav, full-screen menu, mobile dock, footer CTA, cursor, View Transitions, Reveal/SplitLines/Magnetic/Marquee.
4. **Home page:** per 5.1 incl. SignalRibbon (R3F) and pinned Idea → Interface → Object.
5. **Work and case studies:** grid/list, URL filters, Flip, case study template, Made with Beazify, next-project transition.
6. **Remaining pages:** services, studio, insights, make, contact, legal, 404, JSON-LD.
7. **AI "Signal":** retrieval, concierge, brief builder, Brand Spark, TL;DR + semantic search, all guardrails, 30-question eval.
8. **Quality pass:** Lighthouse every route, axe, keyboard + reduced-motion walkthroughs, Playwright e2e, visual regression at 375/768/1440, 301s, security headers; results table.

## 13. Launch checklist and Awwwards submission

Before launch: zero lorem/TODO/`#` links; US English proofread; auto year; real case study assets with approved testimonials; written logo/testimonial permissions; Lighthouse 95+ mobile; device matrix (iPhone Safari, mid-range Android Chrome, iPad, desktop Chrome/Safari/Firefox/Edge); AI eval passes, spend cap and human handoff tested; brief builder emails, books and lands in CRM; UTMs + cross-domain analytics; 301s, Search Console, Bing, sitemap; legal pages live; socials updated.

Awwwards: submit only when every page is finished; 3–5 screenshots, 30–60s recording (hero, journey, AI, case study transition), concept description ("Signal"), stack and credits. Also CSSDA, FWA, Godly, Siteinspire; build story on LinkedIn and Insights.

After launch (monthly): review funnels and AI logs, add a case study or article, re-run Lighthouse and accessibility checks.

---

## Addendum A: Mobile as an operating system ("Signal OS")

Client direction (3 Dec 2026): on phones the site should look and behave like a mobile app / operating system, while staying coherent and consistent with the desktop web view.

**Principle: one system, two postures.** Desktop is the *editorial* posture (Swiss grid, square editorial blocks, huge type, cursor). Mobile is the *OS* posture (rounded app surfaces, a dock, sheets, large titles, press feedback). Both share the same tokens, type, colour, copy, IA order and motion easing, so moving between them feels like the same product on two devices, not two designs.

How each desktop element maps to its mobile OS counterpart:

| Desktop (editorial) | Mobile (OS) | Shared |
| --- | --- | --- |
| Top nav with links + "Start a project" | Status bar: mark, live Lagos time with signal dot, "Menu" | Mark, Lagos clock, order of items |
| Full-screen typographic menu | Home screen: app tiles (Work, Services, Studio, Insights, Make, Contact) + one live "widget" (latest case study) | Same items, same order, same labels |
| Floating "Start a project" CTA + orb bottom-right | Dock: glass pill with Start a project + Signal orb, hides on scroll down | Same two actions |
| Page H1 in the editorial grid | Large title that collapses into the status bar on scroll | Same H1 text |
| Editorial blocks, radius 0 | App surfaces, radius 24px (continuous-corner feel) | `--radius-surface` token switches per breakpoint |
| Gradient-wipe page transition | Push/pop slide (forward/back) with the same easing | `--ease-out-expo` |
| AI side panel (20px radius) | Bottom sheet with grabber, drag to full screen | Same component, different container |
| Filter chips row | Segmented control + chips in a horizontally scrolling rail | Same chip component |
| Hover reveals | Press states (scale 0.97 spring) and tap-to-expand | Same content |

Rules:

- Safe areas respected (`env(safe-area-inset-*)`), `viewport-fit=cover`, theme-color matches the surface.
- Press feedback is visual first; optional light haptic (`navigator.vibrate(8)`) only on primary actions and only where supported.
- No fake device chrome (no drawn notch, battery or carrier). The OS feeling comes from structure and behaviour, not imitation.
- OS posture applies below 768px. Tablets get the editorial posture with touch affordances.
- Every OS component has a desktop twin documented in `/styleguide`.

## Addendum B: Decisions log

**Phase 1 (3 Dec 2026)**

- **Superseded 3 Dec 2026, see below.** ~~Signal colours sampled from the old site logo (`logo-dark.png`): amber `#EBA43C` → magenta `#B2207F`.~~
- Contrast fixes, all verified:
  - `stone #8A8780` is 5.49:1 on ink but only 3.18:1 on paper. Added `stone-deep #67645D` (5.23:1 on paper) for secondary text on light.
  - Added `signal-magenta-bright #F0559A` (6.06:1 on ink, 5.35:1 on graphite) for magenta text and focus rings on dark.
  - The filled ("solid") button uses the fg/bg pair, not the gradient: paper text on the amber end fails AA.
- Beazify module tokens taken from the Beazify codebase: cyan `#3A9FDD`, magenta `#F2373A`, yellow `#EBC12B`, key `#111111`, ink `#1D1D1F`, mist `#F5F5F7`.
- Fonts (free tier until paid licences are supplied): Inter Tight (display), Instrument Serif italic (accent), Geist (body/UI), Geist Mono (labels).
- Next.js 16 with Cache Components enabled (Partial Prerendering is built in). `middleware` is now `proxy.ts`.

**Logo and contact update (3 Dec 2026)**

- Public email is **info@beazyn.com** (replaces hello@).
- New logo supplied (`docs/brand/Beazyn-logo_color.png`, `Beazyn-logo_white.png`, 3000×2121). Vectorised to `public/brand/*.svg` and `lib/brand/logo-paths.ts`. Mark separated from the script wordmark by color; the outer ring arc hidden under the script "e" is completed for the standalone mark using the ring's measured spiral (inner radius 182→190, outer 229→237). Replace with the designer's master SVG when available.
- Signal colors re-sampled down the stem of the new mark: amber `#FCAA1D` → coral `#EF524D` → magenta `#D51F76` → violet `#A7028A`.
  - `signal-amber #FCAA1D`: gradient start, 10.2:1 on ink, never text on paper (1.71:1).
  - `signal-magenta #D51F76`: brand magenta, large text only on paper (4.34:1).
  - `signal-violet #A7028A` (new): gradient end; accent text, focus and selection on paper (6.17:1; paper on violet 6.17:1).
  - `signal-magenta-bright #F0559A`: unchanged, accent and focus on dark.
  - `--signal` gradient: `100deg in oklab`, amber → magenta 62% → violet. `--signal-bright` (text on dark) ends on magenta-bright.


**Phases 2–3 (3 Dec 2026)**

- **Placeholders never reach the site.** Every Sanity document has a "This is a placeholder" switch. All public GROQ queries exclude placeholders; testimonials also need `approved`, client logos need `logoPermission`. The Studio's "Needs content" list shows every placeholder with a "What's missing" note.
- **Seed** (`npm run seed:build`, `npm run seed:import`): site settings and the 14 Beazify products (from Beazify's own catalog, NGN prices) are real; services (drafted copy), FAQs (questions only), case studies, team, testimonial and three articles (brief titles) are placeholders.
- **Data layer:** `sanityFetch` uses `'use cache'` + `cacheLife('max')` + tags (`<type>` and `<type>:<slug>`); the Sanity webhook at `/api/revalidate` expires them with `revalidateTag(tag, 'max')`. Settings fall back field by field to the verified facts in `lib/site.ts` until Sanity is connected.
- **Studio** at `/studio-admin` renders on request (admin tool; its catch-all params would otherwise block site-wide icon metadata under Cache Components). Visual editing / Presentation tool deferred until content exists.
- **Reveals use IntersectionObserver + CSS**, not GSAP, to stay inside the JS budget. GSAP ScrollTrigger is reserved for pinned/scrubbed storytelling (Phase 4 Idea → Interface → Object).
- **Headline reveal** masks words and staggers them by line, so it reads as a line reveal and keeps `<em>` accents; the heading keeps its accessible name via `aria-label`.
- **Page transitions:** phones push/pop (OS posture); desktop lifts the old page and wipes the new one up over the signal gradient. Header is pinned with its own view-transition name. Reduced motion: no slides.
- **Ask Signal (interim until Phase 7):** opens from nav, menu, dock and ⌘K/Ctrl+K; routes starter questions to the right pages and always offers email/phone/WhatsApp. Never pretends to answer.
- **Footer newsletter deferred** to Phase 6/7 (needs Resend + consent); no form ships without a working backend.
- **Testing fix:** the Playwright "iphone-375" project used a misspelled device name and silently ran at 1280px during Phase 1. Fixed, viewport pinned, and a test now asserts each project's real width.

**Phases 4–8 (3–4 Dec 2026)**

Content and preview

- **Design-preview mode** (`NEXT_PUBLIC_DEMO_CONTENT=1`): the client asked to finish the design before supplying content. Every template renders with fictional sample clients, people and numbers (`lib/content/demo.ts`), a visible "Design preview · sample content" badge, and `robots.txt` blocking indexing. In production the flag is off: only CMS content renders and empty sections hide.
- **Generated artwork** stands in for photography in preview and as poster art: deterministic per seed, built from the logo's rings and stems, served as SVG data URLs.
- The **Beazify catalog** (14 products, NGN prices) is real data and renders in production even without Sanity.

Deviations from the brief, with reasons

- **Claude via the official Anthropic SDK, not the Vercel AI SDK.** Same features (streaming, tool calls, generative UI cards, structured output, server-side refusal fallback) with fewer layers. Provider swap would need an adapter in `lib/ai`.
- **Hero ribbon on raw WebGL, not React Three Fiber.** R3F pulled in ~900KB of three.js for one full-screen shader; the raw version is a few KB with an identical shader. It's skipped on software renderers, reduced motion, Save-Data and low-memory devices, and on phones starts on first scroll/touch at reduced resolution and 30fps.
- **Page H1s use a CSS rise** (painted from the first frame) instead of the word-mask reveal, which delayed the largest contentful paint by ~1.4s on mobile. All other headings keep the line-by-line mask, applied lazily as they approach the viewport.
- **Scroll reveals use IntersectionObserver + CSS**; GSAP is used for the pinned Journey and Flip filtering only, loaded on demand.
- **`experimental.inlineCss`** inlines ~21KB (gz) of CSS: removes the render-blocking stylesheet round trip (mobile FCP/LCP ~2.0s → ~1.2s).
- **Instrument Serif** (accent words) is preloaded with `font-display: optional` so late swaps can't re-wrap headlines (CLS 0.08 → 0.001 on /services).
- **Logo served as cached SVG files** via `<img>` (`public/brand/*`, 7 variants) rather than inline paths, which were repeated in HTML and the RSC payload (home HTML 662KB → ~500KB).
- **301** (not Next's default 308) for old `.html` URLs, as the brief specifies.
- **Brief email is HTML/text, not PDF.** PDF generation can be added with React PDF if needed.
- **Voice mode** uses the browser's speech recognition where supported (Chrome, Safari); the mic button hides elsewhere.
- **Tilt-reactive hero** not implemented: iOS requires a permission prompt for motion sensors, which isn't worth the friction on a first visit. Touch devices get the idle loop.

Measured (local, preview content; laptop under other load, so ±4 points): see the Phase 8 report in the session summary. Confirm on Vercel with PageSpeed Insights after deploy.

### Real portfolio (2026-12-04)
- 25 real projects now live in `lib/content/portfolio.ts`, with images in `assets/work/` (built by `scripts/build-portfolio-images.mjs` from the owner's top-portfolio set, the 2026 company profile and the old site's assets). They show in every mode; Sanity case studies replace them once published. The fictional sample projects and clients were removed; sample people, quotes, stats and articles remain preview-only.
- Copy restates only what the images and profile show. No results, years or testimonials are invented for real clients.
- The Mixengen dashboard screenshot had real user emails, usernames and an admin handle; these are blurred in the published image.
- Cutouts render on a studio backdrop (`fit: "contain"`), so one image works in any frame ratio.
- Trade-off: a real image is now the largest element on /work and on case studies. Mobile Lighthouse (simulated) there is 75–88, against 97 with generated art; the real paint measured locally is about 0.6 s. Home 89–92, Make pages 97–99.

### Redesign R1: light, Apple-style system + home structure (2026-12-04)
- Owner chose a light Apple-style site. Default theme is now light (white, #f5f5f7 tiles, #1d1d1f text, #6e6e73 secondary); `.theme-ink` marks dark chapters (home hero, Journey, 404, menu). Rounded 28px tiles on all screens; semibold Inter Tight headlines; Apple-style eyebrow labels; primary action is a solid pill.
- Instrument Serif retired: accent words are grey (Apple's two-tone headline) or the deep signal gradient, which passes 3:1 on white.
- Header: frosted light bar, transparent and light-on-dark only over the home hero.
- Home order: hero, client strip, selected work (lead + two-up grid), What we make (bento tiles with real work), Journey (dark), How it works (three steps, fixed quote), proof (preview only), FAQ, Ask Signal. BrandSpark and Insights removed from home.
- Services and general FAQs are now real content (`lib/content/services.ts`), based on the company profile's service families. Service prices are hidden everywhere (owner's decision); Beazify product prices from its catalog are still shown.
- Phones: +234 704 444 8894, +234 707 300 0029.
- The tribute videos in ~/Documents are a private memorial and are never used.
- Benchmarked against izzyfounder.com: kept its strengths (story-led process, fixed-quote reassurance, FAQ), added what it lacks (real case studies, named clients, a deliverables list per service).

### Make page, worn photos and app showcase (2026-12-04)
- New real photos: Dakore Green Estate team, Keystone Bank polo team, Sports & Games Fest squads (orange, yellow). Added to the kits and Dakore case studies; both now open on the people, not the mock-up.
- /make: "From mock-up to match day" scenes (CSS scroll-driven: the mock-up shrinks into its corner to reveal the real photo; end state shown without support or with reduced motion) and a "Worn, carried, kept" masonry wall with view-timeline rise-ins and parallax.
- App showcase: auto-advancing phone carousel (home and /services/digital). Pauses on hover, focus, off-screen, hidden tab and via a pause button (WCAG 2.2.2); never auto-plays with reduced motion.
- Header over the home hero now uses the hero's solid near-black (was transparent): same look, and contrast no longer depends on what is behind it.
- "Trusted by" now lists every client name, including MDB Luxury.

### Phase 2: transitions + signature intro (2026-12-04)
- Signature intro (home, first visit per session, never under reduced motion): the "b" mark draws in the signal gradient, fills, then opens as a portal onto the hero (~2.3s). Pure CSS; a tiny inline gate script runs before first paint. aria-hidden, pointer-events none, and the hero headline waits for it. LCP unchanged (~1.1s); Speed Index ~3s is the intended reveal.
- Desktop page transition is now a Framer-style card stack: the old page sinks into a dimmed rounded card, the new one rises over it led by a thin magenta line. Phones keep the OS push/pop.
- Scroll-driven chapters (CSS view timelines): hero content recedes on scroll, the dark Journey chapter opens from an inset rounded card to full bleed, work images drift with parallax, the app showcase rises in. Static without support or with reduced motion.
- "Trusted by" is a faded, slow marquee (pause button, static under reduced motion).
- Updated Hallelujah Challenge app (home + sign-in screens) from ~/Downloads/hc app.png; Beazyn's own merch photo (~/Downloads/beazynnn.png) replaces the drawn tee/tote/card on /make and in the Journey "Object" chapter.

### Phase 3: Remotion showreel + Journey with real projects (2026-12-04)
- Showreel built in Remotion (../beazyn-showreel): 21.5 s, 1920×1080, 30 fps, muted loop. Beats: Idea (mark) → Brand (RRS) → Interface (Hallelujah Challenge) → apps (Qube, Purplepay, food) → Object (kits mock-up wipes to the team) → montage (merch, Dakore team, invitations, book) → logo + "Brands, apps and things you can hold." Editorial motion, logo gradient as the only accent, real portfolio only.
- Rendered to public/media: showreel-1080.mp4 (3.4 MB), showreel-540.mp4 (1.1 MB, phones), showreel-poster.jpg. Re-render with `npm run render:site` in ../beazyn-showreel.
- Home: "Twenty seconds of what we make." after the client strip; plays only on screen, never auto-plays under reduced motion, pause control. A CMS (Mux) reel still takes precedence.
- Journey: Idea = Lagos State RRS, Interface = Hallelujah Challenge app, Object = Beazyn's own merch photo; each linked to its project.
- Remotion licence: free for teams up to 3 people; larger companies need a company licence.

### Phase 4: remaining pages + final QA (2026-12-04)
- Studio is now real content from the company profile (`lib/content/studio.ts`): tagline headline "We make magic out of your brand.", story, values, vision and mission, the owner's own four-step process (Let's discuss / agree / execute / monitor), and the logo wall instead of a drawn board. Sample studio copy removed.
- Budgets everywhere are naira ranges (from the owner's earlier brief form): forms, brief builder, Signal, lead scoring. Service prices stay hidden; legal copy updated to match.
- Removed unverified claims: "clients across Africa, the US and Europe" (structured data, llms.txt), "most clients stay for the next", "clients across three continents".
- Fixes: legal side nav (stretched pills → sticky row), related work capped at 3, work grid offsets removed.
- QA: 143/143 e2e on two consecutive runs (WCAG 2.2 AA on every template, 4 viewports). Mobile Lighthouse: 91–99 on home, services, service, make, studio, contact, start, insights; /work 78–80 and case studies 87–88 (photo is the largest element; simulated LCP ~3.8–4.7 s vs ~0.6 s observed locally); accessibility 100 everywhere; best practices 100 (96 on contact/start: localhost CSP notice).
- Owner to confirm: the "reply within one working day" promise (contact, start, forms).
