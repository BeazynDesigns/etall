import { defineArrayMember, defineField, defineType } from "sanity";
import { SOCIAL_PLATFORMS } from "../../constants";

/** Singleton. Studio facts used in nav, footer, contact page, JSON-LD and Signal. */
export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  groups: [
    { name: "brand", title: "Brand", default: true },
    { name: "contact", title: "Contact" },
    { name: "home", title: "Home" },
    { name: "studio", title: "Studio page" },
    { name: "beazify", title: "Beazify" },
  ],
  fields: [
    defineField({
      name: "title",
      type: "string",
      group: "brand",
      initialValue: "Beazyn",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "legalName",
      type: "string",
      group: "brand",
      initialValue: "Beazyn Agencies Limited",
      validation: (r) => r.required(),
    }),
    defineField({ name: "tagline", type: "string", group: "brand", validation: (r) => r.required() }),
    defineField({
      name: "description",
      title: "Default search description",
      type: "text",
      rows: 3,
      group: "brand",
      validation: (r) => r.max(160),
    }),
    defineField({
      name: "email",
      title: "Main email",
      type: "string",
      group: "contact",
      validation: (r) => r.required().email(),
    }),
    defineField({ name: "pressEmail", type: "string", group: "contact", validation: (r) => r.email() }),
    defineField({ name: "careersEmail", type: "string", group: "contact", validation: (r) => r.email() }),
    defineField({
      name: "phones",
      type: "array",
      group: "contact",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "display",
              type: "string",
              description: '"+234 704 444 8894"',
              validation: (r) => r.required(),
            }),
            defineField({
              name: "e164",
              title: "Dial format",
              type: "string",
              description: '"+2347044448894"',
              validation: (r) => r.required().regex(/^\+\d{8,15}$/, { name: "E.164" }),
            }),
          ],
          preview: { select: { title: "display" } },
        }),
      ],
    }),
    defineField({
      name: "whatsapp",
      title: "WhatsApp number (dial format)",
      type: "string",
      group: "contact",
      validation: (r) => r.regex(/^\+\d{8,15}$/, { name: "E.164" }),
    }),
    defineField({
      name: "address",
      type: "object",
      group: "contact",
      fields: [
        defineField({ name: "street", type: "string" }),
        defineField({ name: "locality", type: "string" }),
        defineField({ name: "region", type: "string" }),
        defineField({ name: "country", type: "string" }),
        defineField({ name: "mapUrl", title: "Map link", type: "url" }),
      ],
    }),
    defineField({
      name: "socials",
      type: "array",
      group: "contact",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "platform",
              type: "string",
              options: { list: [...SOCIAL_PLATFORMS] },
              validation: (r) => r.required(),
            }),
            defineField({ name: "url", type: "url", validation: (r) => r.required() }),
          ],
          preview: { select: { title: "platform", subtitle: "url" } },
        }),
      ],
    }),
    defineField({ name: "calLink", title: "Cal.com booking link", type: "url", group: "contact" }),
    defineField({
      name: "heroHeadlines",
      title: "Hero headlines",
      type: "array",
      group: "home",
      description: "First one is live. Others are kept for A/B testing.",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "showreel",
      title: "Showreel (Mux playback ID)",
      type: "string",
      group: "home",
      description:
        "20–30s reel of real work. Enable MP4 support on the Mux asset. The home reel strip only shows when this is set.",
    }),
    defineField({
      name: "headlineStats",
      title: "Headline stats",
      type: "array",
      group: "home",
      description: "Three real numbers only (projects delivered, countries served, years operating).",
      of: [defineArrayMember({ type: "stat" })],
      validation: (r) => r.max(3),
    }),
    defineField({
      name: "studioIntro",
      title: "Studio story",
      type: "text",
      rows: 8,
      group: "studio",
      description: "150–250 words. Blank lines separate paragraphs.",
    }),
    defineField({
      name: "values",
      type: "array",
      group: "studio",
      validation: (r) => r.max(4),
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "title", type: "string", validation: (r) => r.required() }),
            defineField({
              name: "body",
              title: "One sentence",
              type: "string",
              validation: (r) => r.required().max(160),
            }),
          ],
          preview: { select: { title: "title", subtitle: "body" } },
        }),
      ],
    }),
    defineField({
      name: "recognition",
      title: "Awards and press",
      type: "array",
      group: "studio",
      description: "Add once earned. The section stays hidden until then.",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "title", type: "string", validation: (r) => r.required() }),
            defineField({ name: "source", type: "string", description: 'e.g. "Awwwards"' }),
            defineField({ name: "year", type: "number" }),
            defineField({ name: "url", type: "url" }),
          ],
          preview: { select: { title: "title", subtitle: "source" } },
        }),
      ],
    }),
    defineField({
      name: "beazifyUrl",
      title: "Beazify URL",
      type: "url",
      group: "beazify",
      initialValue: "https://beazify.com",
    }),
    defineField({
      name: "beazifyOneLiner",
      title: "Beazify one-liner",
      type: "text",
      rows: 2,
      group: "beazify",
    }),
    defineField({ name: "beazifyReferralCode", title: "Referral code", type: "string", group: "beazify" }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});
