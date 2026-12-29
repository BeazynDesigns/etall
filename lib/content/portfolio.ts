import type { StaticImageData } from "next/image";
import { W } from "./portfolio-images";
import type { CaseStudy, ClientLogo, Img, Link, ServiceSlug, SolutionBlock, WorkCard } from "./types";

/**
 * REAL PORTFOLIO. Beazyn's own projects, bundled with the site so the work pages are never
 * empty, in production too. Sanity case studies replace this list as soon as any are published.
 *
 * Copy only restates what the images and the 2026 company profile show: what was made and for
 * whom. No results, dates or quotes are invented; add those in the CMS when they are confirmed.
 */

const shot = (src: StaticImageData, alt: string, backdrop: "light" | "dark" = "light"): Img => ({
  src,
  alt,
  fit: "contain",
  backdrop,
});
const photo = (src: StaticImageData, alt: string): Img => ({ src, alt, fit: "cover" });
/** Real screenshots staged on the AI backdrop (scripts/web-mockups/stage.mjs). */
const staged = (src: StaticImageData, alt: string, scene: "warm" | "dark" = "warm"): Img => ({
  src,
  alt,
  fit: "contain",
  scene: W.shared[`backdrop-${scene}`],
});

const FORMATS = { name: "Formats Nigeria", role: "Delivery partner" };

const SERVICE: Record<ServiceSlug, Link> = {
  brand: { label: "Brand", href: "/services/brand" },
  digital: { label: "Digital", href: "/services/digital" },
  ai: { label: "AI", href: "/services/ai" },
  growth: { label: "Growth", href: "/services/growth" },
  make: { label: "Make, with Beazify", href: "/services/make" },
};

/** Which service a discipline belongs to. */
export const DISCIPLINE_SERVICE: Record<string, ServiceSlug> = {
  brand: "brand",
  web: "digital",
  app: "digital",
  ai: "ai",
  campaign: "growth",
  merch: "make",
  print: "make",
};

let k = 0;
const key = () => `p${++k}`;
const text = (heading: string, ...body: string[]): SolutionBlock => ({
  _type: "textBlock",
  _key: key(),
  heading,
  body,
});
const full = (image: Img): SolutionBlock => ({ _type: "imageBlock", _key: key(), image, width: "full" });
const wide = (image: Img): SolutionBlock => ({ _type: "imageBlock", _key: key(), image, width: "wide" });
const inset = (image: Img): SolutionBlock => ({ _type: "imageBlock", _key: key(), image, width: "inset" });
const pair = (left: Img, right: Img): SolutionBlock => ({ _type: "imagePair", _key: key(), left, right });
/** A frame from a screen recording of the live MDB site (scripts/case-captures). Only the laptop
    film plays on that page; the other moments are stills, to keep the page light. */
const still = (name: "hero" | "build" | "atelier" | "rail" | "concierge", alt: string): SolutionBlock =>
  wide(photo(W["mdb-luxury"][name], alt));

type Entry = Omit<CaseStudy, "services" | "process" | "results" | "challenge" | "next"> & {
  featured?: boolean;
  challenge?: string[];
};

const ENTRIES: Entry[] = [
  {
    slug: "mdb-luxury",
    title: "A luxury house you can unwrap online",
    client: "Maison De Bethany (MDB Luxury)",
    clientWebsite: "https://maisondebethany.com",
    disciplines: ["web", "ai"],
    industry: "retail",
    featured: true,
    media: {
      image: photo(
        W["mdb-luxury"].cover,
        "The MDB Luxury home page: a full-screen slider of bespoke shopping, fashion sourcing, gifting and concierge",
      ),
    },
    snapshot: {
      challenge:
        "Bring a UK and Nigeria luxury gifting and concierge house online with the same care it puts into a hamper.",
      whatWeDid:
        "A rebuilt website with a scroll-built gift, a 3D hamper atelier, a sideways services rail, an AI concierge and WhatsApp.",
      result: "Every service, hamper and collection in one place, with an enquiry one tap away.",
    },
    solution: [
      text(
        "Scope",
        "Design and development of the MDB Luxury website by Maison De Bethany: home, hampers, corporate gifting, concierge, collections and the maison, plus Bethany, an AI concierge, and WhatsApp on every page.",
        "The film below is recorded from the site itself: real scrolling, real clicks, nothing rendered after the fact.",
      ),
      {
        _type: "videoBlock",
        _key: key(),
        media: {
          image: photo(W["mdb-luxury"].laptop, "maisondebethany.com playing on a laptop"),
          video: "/media/work/mdb-luxury/laptop.mp4",
        },
        caption: "A walk through the live site at maisondebethany.com.",
      },
      still(
        "hero",
        "The opening slider: four services, each with its own scene, a magnetic call to action and a custom cursor.",
      ),
      text(
        "Built to impress",
        "The first scroll builds the gift. Behind scaffolding and a crane, a crew of tiny workers raise an MDB parcel stacked with gifts, while a counter runs from 0 to 100% and the line settles: Gifts that build lasting impressions.",
      ),
      still("build", "Scroll drives the build, from “Laying foundations” to “Topped out”."),
      text(
        "The atelier",
        "Watch a hamper come together: a real-time 3D hamper that packs itself as you scroll, from the case and the selection to sealed, ribbon and bow, and ready to leave in awe. Visitors choose the finish of the case and the colour of the ribbon, then drag to turn it.",
      ),
      still("atelier", "Scroll to pack, pick a finish and a ribbon, drag to turn."),
      text(
        "Six ways to indulge",
        "The services run sideways in a pinned rail, so a vertical scroll turns into a slow walk past each one.",
      ),
      still("rail", "The pinned services rail, moved by an ordinary scroll."),
      text(
        "Bethany, the concierge",
        "An AI concierge sits beside WhatsApp on every page. Ask it for a hamper, a corporate order or a sourcing request, and it answers in the house's voice and points to the right next step.",
      ),
      still("concierge", "Asking Bethany to curate a corporate hamper."),
      {
        _type: "deviceMockup",
        _key: key(),
        device: "phone",
        screens: [
          photo(W["mdb-luxury"]["mobile-hero"], "MDB Luxury on a phone: the opening slider"),
          photo(W["mdb-luxury"]["mobile-build"], "MDB Luxury on a phone: the gift being built"),
          photo(W["mdb-luxury"]["mobile-concierge"], "MDB Luxury on a phone: Bethany, the AI concierge"),
        ],
        caption: "The same experience, rebuilt for the phone.",
      },
      wide(staged(W["mdb-luxury"]["page-hampers"], "The MDB Luxury hampers page", "dark")),
      wide(staged(W["mdb-luxury"]["page-corporate"], "The MDB Luxury corporate gifting page", "dark")),
    ],
    credits: [{ name: "Beazyn", role: "Web design and development, AI concierge" }],
  },
  {
    slug: "hallelujah-challenge",
    title: "An altar of praise, in every pocket",
    client: "Hallelujah Challenge",
    disciplines: ["app", "web"],
    industry: "faith",
    featured: true,
    media: {
      image: shot(
        W["hallelujah-challenge"].website,
        "The Hallelujah Challenge website on a laptop, opening on The Lord Reigns",
      ),
    },
    snapshot: {
      challenge: "Give the Hallelujah Challenge community a home of its own, on phone and on the web.",
      whatWeDid: "A mobile app and a full website, designed and built by Beazyn.",
      result: "Live sessions, replays, testimonies and giving, in one place on phone and web.",
    },
    solution: [
      text(
        "The app",
        "Sign-in opens on the crowd: millions of worshipers, one tap to continue with email or Google, or skip. Home opens on scripture and a single, obvious action: join the live session. Tabs for Hallelujah replays, news and Explore keep everything else one tap away.",
      ),
      pair(
        shot(
          W["hallelujah-challenge"].app,
          "Hallelujah Challenge app home: Welcome to your altar of praise, with The Lord Reigns and a Join live button",
        ),
        shot(
          W["hallelujah-challenge"]["app-signin"],
          "Hallelujah Challenge sign-in screen: Millions of worshipers around the world, continue with email or Google",
        ),
      ),
    ],
    credits: [{ name: "Beazyn", role: "App and web design, development" }],
  },
  {
    slug: "rrs-lagos",
    title: "A fleet you can recognise from across the road",
    client: "Lagos State Rapid Response Squad",
    disciplines: ["brand"],
    industry: "public",
    featured: true,
    media: {
      image: shot(
        W["rrs-lagos"].fleet,
        "RRS patrol cars, armoured trucks and a patrol boat in red, white and blue livery beside the RRS crest",
      ),
    },
    snapshot: {
      challenge: "Give a Nigeria Police division one identity across cars, armoured vehicles and boats.",
      whatWeDid: "The crest, plus livery for patrol cars, armoured tanks and patrol boats.",
      result: "One red, white and blue system, legible on every vehicle the squad runs.",
    },
    solution: [
      text(
        "Scope",
        "Logo design, vehicle branding, boat branding and armoured tank branding for the Lagos State Rapid Response Squad, delivered with Formats Nigeria.",
      ),
      full(shot(W["rrs-lagos"].identity, "RRS crest beside the branded fleet")),
      wide(shot(W["rrs-lagos"].fleet, "RRS fleet: patrol cars, armoured vehicles and a patrol boat")),
    ],
    credits: [FORMATS],
  },
  {
    slug: "providusbank",
    title: "A bank website that leads with the offer",
    client: "ProvidusBank",
    disciplines: ["web"],
    industry: "fintech",
    featured: true,
    media: {
      image: shot(W.providusbank.website, "The ProvidusBank website on a laptop, featuring Providus Switch"),
    },
    solution: [
      text(
        "Scope",
        "Website design for ProvidusBank, from the home page and its Providus Switch campaign to the about, team and contact pages, delivered with Formats Nigeria.",
      ),
      {
        _type: "videoBlock",
        _key: key(),
        media: {
          image: photo(W.providusbank.tvc, "ProvidusBank TV commercial"),
          video: "/media/work/providusbank/tvc.mp4",
        },
        caption: "The ProvidusBank TV commercial.",
      },
      wide(photo(W.providusbank["pages-perspective"], "ProvidusBank pages, including the Switch home page")),
    ],
    credits: [FORMATS],
  },
  {
    slug: "team-kits",
    title: "Kits made to be worn on match day",
    client: "Keystone Bank · Arts Lagos · Sports & Games Fest",
    disciplines: ["merch"],
    industry: "sport",
    featured: true,
    media: {
      image: photo(
        W["team-kits"]["sports-and-games-team"],
        "A football squad in orange Sports & Games Fest jerseys with Clefity and Vocals logos",
      ),
    },
    solution: [
      text(
        "Scope",
        "Design and production of team kits: gradient jerseys for the Sports & Games Fest with Clefity and Vocals, a patterned Arts Lagos shirt, and Keystone Bank football and polo kits.",
      ),
      full(
        shot(
          W["team-kits"].lineup,
          "Three jersey mock-ups: Sports & Games Fest, Arts Lagos and Keystone Bank",
        ),
      ),
      text(
        "Match day",
        "The mock-ups are where approval happens. The pitch is where it counts: the same designs, produced and worn.",
      ),
      pair(
        shot(
          W["team-kits"]["sports-and-games"],
          "Orange-to-black Sports & Games Fest jersey with Clefity and Vocals logos",
        ),
        photo(W["team-kits"]["sports-and-games-yellow"], "A squad in the yellow Sports & Games Fest kit"),
      ),
      full(
        photo(
          W["team-kits"]["keystone-polo-team"],
          "Four polo players in Keystone Bank jerseys and caps, holding helmets and mallets",
        ),
      ),
      pair(
        shot(W["team-kits"]["arts-lagos"], "Blue patterned Arts Lagos jersey with red cuffs"),
        shot(W["team-kits"]["keystone-bank"], "Keystone Bank football kit with zip collar, shorts and socks"),
      ),
    ],
    credits: [{ name: "Beazyn", role: "Kit design and production" }],
  },
  {
    slug: "nathaniel-bassey",
    seo: { title: "Nathaniel Bassey logo and website case study" },
    title: "An official home for a worship voice",
    client: "Nathaniel Bassey",
    clientWebsite: "https://nathanielbassey.com",
    disciplines: ["brand", "web"],
    industry: "media",
    featured: true,
    media: {
      image: photo(
        W["nathaniel-bassey"].home,
        "The nathanielbassey.com home page, opening on a live concert medley",
      ),
    },
    solution: [
      text(
        "Scope",
        "The logo and the official website for the gospel artist Nathaniel Bassey: profile, discography, videos, the Hallelujah Challenge, news and bookings, with song previews that keep playing as you browse, and an app-like experience on phones.",
      ),
      {
        _type: "videoBlock",
        _key: key(),
        media: {
          image: photo(W["nathaniel-bassey"].laptop, "nathanielbassey.com playing on a laptop"),
          video: "/media/work/nathaniel-bassey/laptop.mp4",
        },
        caption: "A walk through the live site, recorded in the browser.",
      },
    ],
    credits: [{ name: "Beazyn", role: "Logo, web design and development" }],
  },
  {
    slug: "music-promotion",
    title: "Cover art, video and promotion for gospel releases",
    client: "Peace Ige · Gaius · Mayowa Aniyikaye",
    disciplines: ["campaign"],
    industry: "media",
    featured: true,
    media: {
      image: shot(
        W["music-promotion"]["peace-ige"],
        "Our God Is Able by Peace Ige shown in a music app, with its cover art",
      ),
    },
    solution: [
      text(
        "Scope",
        "Art design, video production and YouTube promotion for gospel artists, from the cover to the release campaign.",
      ),
      full(
        staged(W["music-promotion"].campaign, "Release artwork for Peace Ige, A Winner and Jesus Everywhere"),
      ),
      pair(
        shot(W["music-promotion"]["peace-ige"], "Our God Is Able by Peace Ige, trending in a music app"),
        shot(
          W["music-promotion"]["jesus-everywhere"],
          "Jesus Everywhere by Gaius, YouTube release thumbnail",
        ),
      ),
    ],
    credits: [{ name: "Beazyn", role: "Art direction, video, promotion" }],
  },
  {
    slug: "qube-mfb",
    title: "Banking that starts with “do more with your money”",
    client: "Qube Microfinance Bank",
    disciplines: ["app"],
    industry: "fintech",
    media: {
      image: shot(W["qube-mfb"].app, "Qube Microfinance Bank app welcome screen: Do more with your money"),
    },
    solution: [
      text(
        "Scope",
        "Mobile app UI/UX and development for Qube Microfinance Bank: onboarding, sign-in and account management.",
      ),
      inset(shot(W["qube-mfb"].app, "Qube app welcome screen with Register and Sign in")),
      wide(
        photo(W["qube-mfb"]["app-family"], "Qube app alongside other Beazyn-built banking and wallet apps"),
      ),
    ],
    credits: [{ name: "Beazyn", role: "App design and development" }],
  },
  {
    slug: "lnsc-lagos",
    title: "Kitting out a neighbourhood safety corps",
    client: "Lagos Neighbourhood Safety Corps",
    disciplines: ["brand", "merch"],
    industry: "public",
    media: {
      image: shot(W["lnsc-lagos"].uniform, "Navy LNSC uniform shirt with gold collar, epaulettes and crests"),
    },
    solution: [
      text(
        "Scope",
        "Uniform and kit design, bicycle branding and vehicle branding for the Lagos Neighbourhood Safety Corps, delivered with Formats Nigeria.",
      ),
      full(
        shot(
          W["lnsc-lagos"].corps,
          "LNSC shield, branded bicycles and vehicles, and corps members in uniform",
        ),
      ),
      inset(shot(W["lnsc-lagos"].uniform, "LNSC uniform shirt")),
    ],
    credits: [FORMATS],
  },
  {
    slug: "purplepay",
    title: "Two wallets, nine shortcuts, one thumb",
    client: "Purplepay",
    disciplines: ["app"],
    industry: "fintech",
    media: {
      image: shot(W.purplepay.app, "Purplepay app home with dollar and naira wallets and a grid of actions"),
    },
    solution: [
      text(
        "Scope",
        "Mobile app design for Purplepay: dollar and local wallets up top, then send money, fund wallet, conversion, loans, bills, vendors, history and cards.",
      ),
      inset(shot(W.purplepay.app, "Purplepay home screen")),
    ],
    credits: [{ name: "Beazyn", role: "App design" }],
  },
  {
    slug: "music-banq",
    title: "Contracts and split sheets for working musicians",
    client: "Music Banq",
    disciplines: ["app", "brand"],
    industry: "media",
    media: {
      image: shot(
        W["music-banq"].app,
        "Music Banq app icon and two screens: contracts dashboard and split sheets",
      ),
    },
    solution: [
      text(
        "Scope",
        "App icon and mobile app design for Music Banq: a contracts dashboard, label invites, and split sheets you can create, upload, sign and track.",
      ),
      wide(shot(W["music-banq"].app, "Music Banq contracts dashboard and split sheets screens")),
    ],
    credits: [{ name: "Beazyn", role: "Brand mark and app design" }],
  },
  {
    slug: "food-delivery-app",
    seo: { title: "Food delivery app design case study" },
    title: "Order, relax, and we deliver, fast",
    client: "Food delivery platform",
    disciplines: ["app"],
    industry: "food",
    media: {
      image: shot(
        W["food-delivery-app"].app,
        "Food delivery app: home with categories and restaurants, and a restaurant page",
      ),
    },
    solution: [
      text(
        "Scope",
        "Mobile app design for a food delivery platform: filters for pickup, ratings, time and price, food categories, popular restaurants, restaurant pages, group orders and reorder.",
      ),
      wide(shot(W["food-delivery-app"].app, "Food delivery app screens")),
    ],
    credits: [{ name: "Beazyn", role: "App design" }],
  },
  {
    slug: "mixengen",
    title: "The control room behind a music services platform",
    client: "Mixengen",
    disciplines: ["web"],
    industry: "media",
    media: {
      image: staged(
        W.mixengen.dashboard,
        "Mixengen admin dashboard listing users (personal details blurred)",
        "dark",
      ),
    },
    solution: [
      text(
        "Scope",
        "An admin platform for Mixengen: manage artists, admins and engineers, projects, services, transactions, financials and coupons.",
      ),
      wide(
        staged(
          W.mixengen.dashboard,
          "Mixengen admin dashboard, user management view (personal details blurred)",
          "dark",
        ),
      ),
    ],
    credits: [{ name: "Beazyn", role: "Platform design and development" }],
  },
  {
    slug: "dakore-homes",
    title: "Site and sales wear for a property developer",
    client: "Dakore Homes",
    disciplines: ["merch"],
    industry: "real-estate",
    media: {
      image: photo(
        W["dakore-homes"]["team-photo"],
        "Six members of the Dakore Green Estate team in their green-and-black shirts",
      ),
    },
    solution: [
      text(
        "Scope",
        "Branded workwear for Dakore Homes Int'l Limited: hi-vis vests and hard hats for site teams, and green-and-black shirts for the Dakore Green Estate.",
      ),
      pair(
        shot(W["dakore-homes"]["site-vest"], "Dakore Homes branded hi-vis vest and white hard hat"),
        shot(
          W["dakore-homes"]["green-estate-shirt"],
          "Dakore Green Estate black shirt with green yoke and white piping",
        ),
      ),
      inset(photo(W["dakore-homes"]["team-photo"], "The Dakore Green Estate team wearing the shirts")),
    ],
    credits: [{ name: "Beazyn", role: "Design and production" }],
  },
  {
    slug: "uniforms",
    title: "Uniforms that make a team look like one",
    client: "LP39 Missions · Legrande Properties · OSS",
    disciplines: ["merch"],
    industry: "real-estate",
    media: {
      image: shot(W.uniforms.lineup, "Branded shirts for RCCG LP39 Missions and Legrande Properties"),
    },
    solution: [
      text(
        "Scope",
        "Shirt production and uniform branding for corporate, church and security teams, from embroidered crests to department patches.",
      ),
      pair(
        shot(W.uniforms["lp39-missions"], "Navy and charcoal shirt with RCCG and LP39 Missions badges"),
        shot(W.uniforms.legrande, "White Legrande Properties shirt with department patches", "dark"),
      ),
      inset(
        photo(W.uniforms["oss-security"], "OSS security jacket and cap with embroidered security badges"),
      ),
      full(shot(W.uniforms.range, "A range of branded polos, jerseys, work shirts and a hi-vis vest")),
    ],
    credits: [{ name: "Beazyn", role: "Design and production" }],
  },
  {
    slug: "print",
    seo: { title: "Book, magazine and invitation printing" },
    title: "Books, magazines and invitations, off the press",
    client: "Publishing & events",
    disciplines: ["print"],
    featured: true,
    industry: "media",
    media: {
      image: photo(
        W.print["wedding-passport"],
        "Green wedding passport invitations with gold foil, ribbon and boarding-pass inserts",
      ),
    },
    solution: [
      text(
        "Scope",
        "Design and print for authors, publishers and events: the Motherhood book by Dunayo Adeleke-Itoyeng, the Going Above magazine, and passport-style wedding invitations.",
      ),
      pair(
        photo(W.print["motherhood-book"], "Stacks of the printed Motherhood book"),
        photo(W.print["going-above-magazine"], "Copies of Going Above magazine in sleeves"),
      ),
      wide(photo(W.print["wedding-passport"], "Wedding passport invitations with gold foil and ribbon")),
    ],
    credits: [{ name: "Beazyn", role: "Design and print" }],
  },
  {
    slug: "merchandise",
    title: "Merchandise people keep using",
    client: "MTN Foundation · OIC ’26",
    disciplines: ["merch"],
    industry: "telecoms",
    media: {
      image: shot(
        W.merchandise.lineup,
        "OIC ’26 Let There Be Light tee and MTN-branded backpack and lunch bag",
      ),
    },
    solution: [
      text(
        "Scope",
        "Branded tents, bags, bottles, tees and promotional items, including MTN Foundation kit and conference tees.",
      ),
      pair(
        shot(W.merchandise["oic-tee"], "White Let There Be Light tee for OIC ’26"),
        shot(W.merchandise["mtn-bags"], "Grey and yellow backpack with MTN lunch bag"),
      ),
      wide(
        shot(W.merchandise["mtn-foundation-cart"], "MTN Foundation branded vending cart with products board"),
      ),
      full(shot(W.merchandise.range, "Branded canopy tents, bags, a wheelbarrow and water bottles")),
    ],
    credits: [{ name: "Beazyn", role: "Design and production" }],
  },
  {
    slug: "shoppers-warehouse",
    title: "A whole store, on web and in an app",
    client: "Shoppers Warehouse",
    clientWebsite: "https://shopperswarehouse.com",
    disciplines: ["web", "app"],
    industry: "retail",
    media: {
      image: staged(
        W["shoppers-warehouse"]["web-and-app"],
        "Shoppers Warehouse e-commerce website and mobile app",
      ),
    },
    solution: [
      text(
        "Scope",
        "An e-commerce website and a mobile app on the App Store and Google Play, with categories from phones and electronics to groceries and fashion.",
      ),
      full(staged(W["shoppers-warehouse"]["web-and-app"], "Shoppers Warehouse on desktop and mobile")),
    ],
    credits: [{ name: "Beazyn", role: "Web and app design, development" }],
  },
  {
    slug: "agc-courier",
    title: "Track a shipment in one search",
    client: "AGC Courier",
    clientWebsite: "https://agccourier.com",
    disciplines: ["web"],
    industry: "logistics",
    media: {
      image: staged(W["agc-courier"].website, "AGC Courier website with a Track Your Shipment search"),
    },
    solution: [
      text(
        "Scope",
        "A logistics platform and website with shipment tracking, shipping and business services.",
      ),
      full(staged(W["agc-courier"].website, "AGC Courier website in a browser window")),
    ],
    credits: [{ name: "Beazyn", role: "Web design and development" }],
  },
  {
    slug: "elax-water",
    title: "Water is life, and a feed worth following",
    client: "Elax Table Water",
    disciplines: ["campaign", "web"],
    industry: "food",
    media: {
      image: photo(W["elax-water"].social, "Elax Table Water social post: Water is Life, a bottle on ice"),
    },
    solution: [
      text(
        "Scope",
        "Social media design for Facebook, Instagram and YouTube (@elaxwater), and the elaxwater.com website.",
      ),
      pair(
        photo(W["elax-water"].social, "Elax Water is Life post"),
        photo(W["elax-water"].website, "elaxwater.com on desktop and mobile"),
      ),
    ],
    credits: [{ name: "Beazyn", role: "Social design and web" }],
  },
  {
    slug: "the-soup-bay",
    title: "A menu you can smell through the screen",
    client: "The Soup Bay",
    disciplines: ["web"],
    industry: "food",
    media: {
      image: staged(W["the-soup-bay"].website, "thesoupbay.com website, a long page of soups and dishes"),
    },
    solution: [
      text("Scope", "Website design for The Soup Bay (thesoupbay.com)."),
      full(staged(W["the-soup-bay"].website, "The Soup Bay website")),
    ],
    credits: [{ name: "Beazyn", role: "Web design" }],
  },
  {
    slug: "this-is-lagos",
    title: "This Is Lagos, lit up over the road",
    client: "Lagos State Government",
    disciplines: ["campaign"],
    industry: "public",
    media: {
      image: photo(W["this-is-lagos"].gantry, "Illuminated This Is Lagos gantry over a busy road at night"),
    },
    solution: [
      text("Scope", "Gantry design for the This Is Lagos campaign, delivered with Formats Nigeria."),
      full(photo(W["this-is-lagos"].gantry, "This Is Lagos gantry at night")),
    ],
    credits: [FORMATS],
  },
  {
    slug: "kiosk-branding",
    title: "Street kiosks you can spot from the junction",
    client: "ipNX · MTN",
    disciplines: ["brand"],
    industry: "telecoms",
    media: {
      image: photo(
        W["kiosk-branding"].kiosks,
        "A red ipNX Media Hub kiosk and a yellow MTN SIM registration kiosk",
      ),
    },
    solution: [
      text(
        "Scope",
        "Design and branding of street kiosks for ipNX and MTN SIM registration, delivered with Formats Nigeria.",
      ),
      full(photo(W["kiosk-branding"].kiosks, "ipNX and MTN kiosks")),
    ],
    credits: [FORMATS],
  },
  {
    slug: "mtn-experience-centre",
    seo: { title: "Experience centre 3D concept visualisation" },
    title: "An experience centre, before a brick is laid",
    client: "Concept visualisation",
    disciplines: ["brand"],
    industry: "telecoms",
    media: {
      image: shot(W["mtn-experience-centre"].render, "3D render of a yellow MTN-branded experience centre"),
    },
    solution: [
      text(
        "Scope",
        "3D visualisation and retail interior design for an MTN-branded customer experience centre.",
      ),
      full(
        shot(W["mtn-experience-centre"].render, "Experience centre render with service desks and screens"),
      ),
    ],
    credits: [{ name: "Beazyn", role: "3D visualisation" }],
  },
  {
    slug: "event-set-up",
    seo: { title: "Event set-up and arena branding" },
    title: "Arenas built and branded overnight",
    client: "Events",
    disciplines: ["campaign"],
    industry: "sport",
    media: {
      image: photo(
        W["event-set-up"].arena,
        "Night set-up of an outdoor arena with branded vehicles, red carpet and stage lighting",
      ),
    },
    solution: [
      text("Scope", "Arena build, drapery, seating, red carpet and event branding set-up."),
      full(photo(W["event-set-up"].arena, "Outdoor arena at night")),
      wide(photo(W["event-set-up"].install, "Crew installing drapes, carpet, seating and branded fabric")),
    ],
    credits: [{ name: "Beazyn", role: "Event production" }],
  },
  {
    slug: "movie-and-album-art",
    seo: { title: "Movie poster and album cover design" },
    title: "Posters and covers that sell the story",
    client: "Film & music",
    disciplines: ["campaign", "brand"],
    industry: "media",
    media: {
      image: photo(
        W["movie-and-album-art"]["posters-wide"],
        "Album covers Mama's Song and 23, and posters for Tale of Zozo and Recompense",
      ),
    },
    solution: [
      text("Scope", "Movie banners and album art, including Tale of Zozo, Recompense, Mama's Song and 23."),
      full(shot(W["movie-and-album-art"].posters, "Movie posters and album covers")),
    ],
    credits: [{ name: "Beazyn", role: "Art design" }],
  },
];

const services = (disciplines: string[]): Link[] =>
  [...new Set(disciplines.map((d) => DISCIPLINE_SERVICE[d]).filter(Boolean))].map((s) => SERVICE[s]);

const toCard = (e: Entry): WorkCard => ({
  slug: e.slug,
  title: e.title,
  client: e.client,
  year: e.year,
  disciplines: e.disciplines,
  industry: e.industry,
  media: e.media,
  headlineResult: e.headlineResult,
});

export const portfolioWork: WorkCard[] = ENTRIES.map(toCard);
export const portfolioFeatured: WorkCard[] = ENTRIES.filter((e) => e.featured).map(toCard);

export function portfolioCaseStudy(slug: string): CaseStudy | null {
  const i = ENTRIES.findIndex((e) => e.slug === slug);
  if (i === -1) return null;
  const { challenge, ...e } = ENTRIES[i];
  delete e.featured;
  return {
    ...e,
    challenge: challenge ?? [],
    services: services(e.disciplines),
    process: [],
    results: [],
    next: toCard(ENTRIES[(i + 1) % ENTRIES.length]),
  };
}

/** Work for a service page: projects whose disciplines belong to that service. */
export const portfolioForService = (slug: ServiceSlug, limit = 3): WorkCard[] =>
  portfolioWork.filter((w) => w.disciplines.some((d) => DISCIPLINE_SERVICE[d] === slug)).slice(0, limit);

/** Names from the "Some of our clientele" page of the company profile, plus project clients. */
export const portfolioClients: ClientLogo[] = [
  "ProvidusBank",
  "Keystone Bank",
  "Lagos State RRS",
  "Hallelujah Challenge",
  "Nathaniel Bassey",
  "Dakore Homes",
  "MDB Luxury",
  "Legrande Properties",
  "Bridport Energy",
  "Elax Table Water",
  "Femi Ogunjimi & Associates",
  "SAMTL",
  "Lazovar",
  "Fulcrum",
  "pcl.",
  "Boardingate",
  "The Ministers Law Hub",
].map((name) => ({ name }));
