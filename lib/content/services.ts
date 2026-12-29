import type { Faq, ServiceDetail, ServiceSlug } from "./types";

/**
 * REAL SERVICES. What Beazyn offers, from the 2026 company profile's service families, written
 * as site copy. Used in every mode until services are published in Sanity.
 *
 * Every project gets a fixed quote after a short call. Starting prices and usual timelines are
 * published per service once the owner supplies them (SERVICE_GUIDE below).
 */

const faq = (question: string, ...answer: string[]): Faq => ({ question, answer });

/**
 * COST AND TIME GUIDANCE per service (owner to supply). A starting price in naira and a usual
 * timeline, e.g. { startingPrice: 1500000, timeline: "4–6 weeks" }. Each shows on its service
 * page beside the fixed-quote promise, only once set. Leave a field out to keep it hidden.
 */
export const SERVICE_GUIDE: Partial<Record<ServiceSlug, { startingPrice?: number; timeline?: string }>> = {};

const BASE_SERVICES: Omit<ServiceDetail, "work">[] = [
  {
    slug: "brand",
    seo: {
      title: "Brand identity and logo design in Lagos",
      description:
        "Brand identity design in Lagos: strategy, logo, guidelines, packaging and branding for vehicles, outlets and events. An identity people trust on sight.",
    },
    title: "Brand",
    promise: "An identity people trust on sight, and that holds up everywhere it goes.",
    deliverables: [
      "Brand strategy and positioning",
      "Logo and visual identity",
      "Brand guidelines and stationery",
      "Packaging and graphic design",
      "Vehicle, outlet and event branding",
      "3D visualisation of spaces and kiosks",
    ],
    poweredByBeazify: false,
    problem: [
      "Customers decide whether to trust you in a second, before they read a word. If your logo, colours and signage say three different things, that second goes to someone else.",
      "We build one identity and then put it to work: on screens, uniforms, vehicles, shopfronts and packaging. It's the same system we've rolled out across a police fleet, a city's gantries and a bank's website.",
    ],
    processSteps: [
      { title: "Listen", body: "Your business, your customers, and who you're up against." },
      { title: "Decide", body: "One clear position and the idea the brand is built on." },
      {
        title: "Design",
        body: "Logo, type, colour and voice, tested on real things: a shirt, a sign, a screen.",
      },
      { title: "Roll out", body: "Guidelines, files and production, so it looks right in the wild." },
    ],
    faqs: [
      faq(
        "Do you only design the logo?",
        "No. The logo is the start. We design the full system and the things it lives on: stationery, signage, uniforms, vehicles, packaging and digital.",
      ),
      faq(
        "Can you produce what you design?",
        "Yes. Printing, signage, branded apparel and merchandise are made through Beazify, our sister company, so the colours you approve are the colours you get.",
      ),
      faq(
        "What do you need from us to start?",
        "Someone who can make decisions, whatever you already have (old logos, decks, photos), and an hour to talk about your business.",
      ),
    ],
  },
  {
    slug: "digital",
    seo: {
      title: "Website and app development in Lagos",
      description:
        "Website and app development in Lagos: UI/UX, business and e-commerce sites, web apps, Android and iOS apps, Paystack and Flutterwave payments, and support.",
    },
    title: "Digital",
    promise: "Websites and apps that are clear on day one and easy to run on day one hundred.",
    deliverables: [
      "UI/UX and product design",
      "Business and e-commerce websites",
      "Web applications and portals",
      "Android and iOS apps",
      "Payment and API integrations (Paystack, Flutterwave and more)",
      "Maintenance and support after launch",
    ],
    poweredByBeazify: false,
    problem: [
      "Your website or app is where most people meet you first, usually on a phone and often on a patchy connection. If it's slow, confusing or impossible to update, they leave and don't say why.",
      "We design and build in one team, so what you approve is what ships: banking apps, a worship platform with live sessions, e-commerce on web and mobile, and the admin systems behind them.",
    ],
    processSteps: [
      { title: "Map", body: "Who it's for, what they need to do, and what success looks like." },
      { title: "Prototype", body: "Clickable screens you can test before a line of production code." },
      { title: "Build", body: "Design and engineering together, with progress you can see every week." },
      { title: "Launch and look after", body: "Go live, then updates, fixes and improvements." },
    ],
    faqs: [
      faq(
        "Will I see the design before you build?",
        "Yes. You get a clickable prototype to review and approve before development starts.",
      ),
      faq(
        "Can I update the website myself?",
        "Yes. Websites come with a content system your team can use without calling us.",
      ),
      faq(
        "Do you build for Android and iPhone?",
        "Yes, and for the web. We'll recommend what your users actually need rather than building everything at once.",
      ),
    ],
  },
  {
    slug: "ai",
    seo: {
      title: "AI assistants and automation for business",
      description:
        "AI for your business: assistants for your website or app, workflow automation, search over your own documents, and AI video, with people checking the work.",
    },
    title: "AI",
    promise: "AI that does real work in your business, with people checking what it does.",
    deliverables: [
      "AI assistants for your website or app",
      "Workflow automation for repetitive tasks",
      "Search and answers over your own documents",
      "AI video and content production",
    ],
    poweredByBeazify: false,
    problem: [
      "Everyone is being told to use AI. Few people are told where it pays off, or how to stop it making things up in front of customers.",
      "We start from one job worth automating, build it with guardrails, and measure whether it helps. The assistant on this site, Signal, is our own example: it answers from our content and hands over to a person when it isn't sure.",
    ],
    processSteps: [
      { title: "Find the job", body: "One task where AI saves real time or money." },
      { title: "Prove it", body: "A working prototype on your own data, tested with your team." },
      { title: "Ship it safely", body: "Guardrails, human review and a clear way to hand over to a person." },
      { title: "Measure", body: "Track what it saves, and improve it." },
    ],
    faqs: [
      faq(
        "Will an AI assistant say things that aren't true?",
        "We design against it: answers come from your approved content, it says when it doesn't know, and it hands over to a person.",
      ),
      faq(
        "Is our data safe?",
        "We use providers that don't train on your data, store only what's needed, and agree access with you before we start.",
      ),
    ],
  },
  {
    slug: "growth",
    seo: {
      title: "Digital marketing and social media in Lagos",
      description:
        "Digital marketing in Lagos: strategy, social media management, paid ads on Meta, Google and YouTube, and video, photography and animation.",
    },
    title: "Growth",
    promise: "Campaigns, content and video that keep you in the conversation after launch.",
    deliverables: [
      "Digital strategy",
      "Social media management and content",
      "Paid ads on Meta, Google and YouTube",
      "Video production, photography and animation",
      "Music and video promotion",
      "Album art, posters and movie banners",
    ],
    poweredByBeazify: false,
    problem: [
      "Launching is the easy part. Staying visible every week, on the channels your customers actually use, is where most brands go quiet.",
      "We plan, make and run the content: social feeds, campaign art, music releases and video, all in the same look as your brand.",
    ],
    processSteps: [
      { title: "Plan", body: "Goals, audience, channels and a content calendar." },
      { title: "Make", body: "Design, video, photography and copy in your brand's voice." },
      { title: "Run", body: "Publish, promote and manage the community." },
      { title: "Report", body: "What worked, what didn't, and what we'll change next." },
    ],
    faqs: [
      faq(
        "Is ad spend included?",
        "No. Advertising spend is paid to the platforms separately, so you always see exactly what goes where.",
      ),
      faq(
        "Can you shoot video as well as design?",
        "Yes. Video production, editing, animation and photography are part of the service.",
      ),
    ],
  },
  {
    slug: "make",
    seo: {
      title: "Print, merchandise and uniforms in Lagos",
      description:
        "Print and merch in Lagos with Beazify: branded apparel, uniforms, team kits, corporate gifts, large-format print, books, signage and event branding.",
    },
    title: "Make, with Beazify",
    promise: "Print, merch, uniforms and signage, made by the team that designed them.",
    deliverables: [
      "Branded apparel, uniforms and team kits",
      "Merchandise and corporate gifts",
      "Commercial and large-format print",
      "Books, magazines and invitations",
      "Signage, tents and event branding",
    ],
    poweredByBeazify: true,
    problem: [
      "Most brands look right on screen and wrong in real life: the wrong shade on the shirt, a blurry banner, a gift nobody keeps.",
      "Beazify, our sister company, produces what Beazyn designs. One team, one deadline, from the first sketch to a box of kits at your door.",
    ],
    processSteps: [
      { title: "Brief", body: "What you need, how many, and by when." },
      { title: "Design", body: "Artwork and mock-ups for you to approve." },
      { title: "Sample", body: "A proof or sample before the full run, where it matters." },
      { title: "Produce and deliver", body: "Made, checked and delivered." },
    ],
    faqs: [
      faq(
        "Can I order small quantities?",
        "Many Beazify products start from a single piece, and prices drop as quantities go up.",
      ),
      faq(
        "I already have artwork. Can you just print it?",
        "Yes. Upload it on beazify.com, pick a product and order directly, or send it to us for a check first.",
      ),
    ],
  },
];

/** Questions people ask before they get in touch. Shown on the home and services pages. */
export const SERVICES: Omit<ServiceDetail, "work">[] = BASE_SERVICES.map((x) => ({
  ...x,
  ...SERVICE_GUIDE[x.slug],
}));

export const GENERAL_FAQS: Faq[] = [
  faq(
    "What does Beazyn do?",
    "We're a brand and technology studio in Lagos. We design identities, build websites and apps, run campaigns, and, with our sister company Beazify, produce the print, uniforms and merchandise.",
  ),
  faq(
    "How much does a project cost?",
    "Every project gets a fixed quote after a short call, based on what you actually need. You approve the scope and the price before any work starts.",
  ),
  faq(
    "How long does it take?",
    "It depends on the scope. You'll get a timeline with your quote, and you'll see progress as we go rather than waiting for a big reveal.",
  ),
  faq(
    "Can you do the brand, the website and the merch together?",
    "Yes, and that's where we're most useful. One team carries the same idea from the logo to the app to the shirt, so nothing gets lost between suppliers.",
  ),
  faq(
    "Where are you based? Do you work remotely?",
    "Our studio is in Lekki, Lagos. We work with clients in person and remotely.",
  ),
  faq(
    "How do I start?",
    "Tell us what you're building: book a call, send a message, or describe it to Signal and it will draft a brief for you.",
  ),
];
