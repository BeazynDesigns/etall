/**
 * Legal pages (brief §9.1, §13). DRAFTS written from how this site actually processes
 * data; they must be reviewed by a qualified lawyer before launch.
 */
export type LegalDoc = {
  slug: string;
  title: string;
  summary: string;
  updated: string;
  sections: { h: string; p: string[] }[];
};

const CONTROLLER = "Beazyn Agencies Limited, Emina Crescent, Toyin Street, Ikeja, Lagos, Nigeria";

export const LEGAL: LegalDoc[] = [
  {
    slug: "privacy",
    title: "Privacy policy",
    summary:
      "What we collect, why, who processes it, how long we keep it and your rights under Nigerian, EU/UK and Californian law.",
    updated: "2026-12-03",
    sections: [
      {
        h: "Who we are",
        p: [
          `The controller of your personal data is ${CONTROLLER} ("Beazyn", "we"). Contact us about privacy at info@beazyn.com.`,
        ],
      },
      {
        h: "What we collect",
        p: [
          "Details you give us: your name, work email, company, website, phone number and the content of messages and project briefs you send through our forms, Signal (our studio assistant) or email.",
          "Conversations with Signal: the messages you type, so the assistant can reply and turn them into a brief. We do not ask for sensitive data; please don't share it.",
          "Usage data, only with your consent: pages visited, approximate location from IP, device and browser type, collected through privacy-focused analytics.",
          "Technical data needed to run the site securely, such as IP addresses used briefly for rate limiting and bot protection.",
        ],
      },
      {
        h: "Why we use it and our legal bases",
        p: [
          "To reply to you and prepare proposals (steps at your request before entering a contract, and legitimate interests).",
          "To deliver projects and invoices (contract and legal obligation).",
          "To understand and improve the site, only where you have consented to analytics cookies (consent).",
          "To keep the site secure and prevent abuse (legitimate interests).",
          "To send our newsletter, only if you subscribe (consent). You can unsubscribe from any email.",
        ],
      },
      {
        h: "AI processing",
        p: [
          "Signal is powered by a third-party AI model provider. Your messages are sent to that provider to generate replies and are not used to train their models under our agreement with them.",
          "We store conversation logs in anonymised form for up to 30 days to review quality and safety. A brief is stored only when you choose to send it to us.",
          "Signal can be wrong. It does not quote Beazyn prices; a person confirms scope, timeline and price in a written quote. You can always talk to a person instead.",
        ],
      },
      {
        h: "Who processes data for us",
        p: [
          "Hosting and delivery: Vercel. Database: Supabase. Email: Resend. Booking: Cal.com. Bot protection: Cloudflare Turnstile. Content management: Sanity. Analytics (with consent): PostHog. AI replies: our configured model provider. Video: Mux.",
          "Some of these providers process data outside Nigeria, including in the EU and US. Where they do, we rely on appropriate safeguards such as standard contractual clauses.",
          "We do not sell your personal information, and we do not share it for cross-context behavioral advertising.",
        ],
      },
      {
        h: "How long we keep it",
        p: [
          "Enquiries and briefs: up to 24 months after our last contact, unless we start working together.",
          "Client records: for the period required by Nigerian tax and company law.",
          "Anonymised AI conversation logs: up to 30 days. Analytics: up to 12 months.",
        ],
      },
      {
        h: "Your rights",
        p: [
          "Under the Nigeria Data Protection Act 2023, the GDPR and UK GDPR, you can ask to access, correct, delete, restrict or port your data, object to processing, and withdraw consent at any time.",
          "California residents can ask to know, delete and correct personal information and to opt out of sale or sharing (we do neither). We will not discriminate against you for using these rights.",
          "Email info@beazyn.com to make a request. We reply within one month. You can also complain to the Nigeria Data Protection Commission or your local data protection authority.",
        ],
      },
      {
        h: "Children",
        p: ["This site is not directed at children under 16, and we do not knowingly collect their data."],
      },
      {
        h: "Changes",
        p: [
          "We will update this page when our practices change and show the date of the latest version below the title.",
        ],
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms of use",
    summary: "The rules for using beazyn.com, Signal and Brand Spark.",
    updated: "2026-12-03",
    sections: [
      {
        h: "About these terms",
        p: [
          `These terms govern your use of beazyn.com, operated by ${CONTROLLER}. Project work is covered by a separate written agreement.`,
        ],
      },
      {
        h: "Using the site",
        p: [
          "You may browse and share links to the site. You agree not to misuse it: no attempts to break security, overload our systems, scrape at scale or use Signal to generate content unrelated to a project with Beazyn.",
        ],
      },
      {
        h: "Signal and Brand Spark",
        p: [
          "Signal and Brand Spark are AI tools that help you describe a project and explore early creative directions. Their outputs are starting points, not finished design, legal or commercial advice.",
          "Brand Spark directions are generated automatically and may resemble existing marks or names. Before using any output commercially, have it developed and checked, which is what our designers do.",
          "Anything Signal says about scope or timing is indicative. Only a written quote or proposal from Beazyn is binding.",
        ],
      },
      {
        h: "Intellectual property",
        p: [
          "The site's design, code, text and the Beazyn and Beazify names and logos belong to Beazyn or its licensors. Client work shown in case studies belongs to the respective clients and is shown with permission.",
          "You keep the rights to anything you send us. You allow us to use it to respond to you and prepare a proposal.",
        ],
      },
      {
        h: "Beazify",
        p: ["Orders placed on beazify.com are governed by Beazify's own terms, shown at checkout."],
      },
      {
        h: "Liability",
        p: [
          "The site is provided as is. To the extent the law allows, we are not liable for indirect losses arising from use of the site or its AI tools. Nothing in these terms limits liability that cannot be limited by law.",
        ],
      },
      {
        h: "Governing law",
        p: [
          "These terms are governed by the laws of the Federal Republic of Nigeria, and the courts of Lagos State have jurisdiction, without affecting any mandatory consumer rights where you live.",
        ],
      },
    ],
  },
  {
    slug: "cookies",
    title: "Cookie policy",
    summary: "The few cookies we use, and how to change your choice.",
    updated: "2026-12-03",
    sections: [
      {
        h: "Our approach",
        p: [
          "Non-essential cookies are off until you say yes. Declining is as easy as accepting, and you can change your choice anytime from the link in the footer.",
        ],
      },
      {
        h: "Essential",
        p: [
          "A small cookie remembers your consent choice. Security services (rate limiting and Cloudflare Turnstile) may set short-lived technical cookies to prevent abuse.",
        ],
      },
      {
        h: "Analytics (only with consent)",
        p: [
          "PostHog measures which pages and features are used so we can improve them. Session recordings, if enabled, mask everything you type.",
        ],
      },
      {
        h: "Embedded services",
        p: [
          "The booking calendar (Cal.com) and video player (Mux) may set their own cookies when you use them.",
        ],
      },
    ],
  },
];

export const getLegal = (slug: string) => LEGAL.find((d) => d.slug === slug) ?? null;
