import { defineField, defineType } from "sanity";
import { INDUSTRIES } from "../../constants";
import { imageWithAlt, placeholderFields, statusGroup, todoTitle } from "../shared";

export const teamMember = defineType({
  name: "teamMember",
  title: "Team member",
  type: "document",
  groups: [{ name: "content", title: "Content", default: true }, statusGroup],
  fields: [
    ...placeholderFields,
    defineField({ name: "name", type: "string", group: "content", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      type: "slug",
      group: "content",
      options: { source: "name" },
      validation: (r) => r.required(),
    }),
    defineField({ name: "role", type: "string", group: "content", validation: (r) => r.required() }),
    defineField({
      name: "bio",
      type: "text",
      rows: 3,
      group: "content",
      description: "About 40 words.",
      validation: (r) => r.max(320),
    }),
    imageWithAlt("photo", "Portrait", { description: "Same backdrop and lighting for everyone." }),
    imageWithAlt("candid", "Candid photo", { description: "Shown on hover or tap." }),
    defineField({ name: "linkedin", title: "LinkedIn URL", type: "url", group: "content" }),
    defineField({ name: "order", type: "number", group: "content", initialValue: 100 }),
  ],
  orderings: [{ title: "Order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: {
    select: { title: "name", subtitle: "role", media: "photo", placeholder: "placeholder" },
    prepare: ({ title, subtitle, media, placeholder }) => ({
      title: todoTitle(title, placeholder),
      subtitle,
      media,
    }),
  },
});

export const client = defineType({
  name: "client",
  title: "Client",
  type: "document",
  groups: [{ name: "content", title: "Content", default: true }, statusGroup],
  fields: [
    ...placeholderFields,
    defineField({ name: "name", type: "string", group: "content", validation: (r) => r.required() }),
    imageWithAlt("logo", "Logo", { description: "SVG preferred, single color." }),
    defineField({ name: "website", type: "url", group: "content" }),
    defineField({ name: "industry", type: "string", group: "content", options: { list: [...INDUSTRIES] } }),
    defineField({
      name: "logoPermission",
      title: "We have written permission to show this logo",
      type: "boolean",
      group: "content",
      initialValue: false,
      description: "Logos without permission never appear on the site (brief §13).",
    }),
    defineField({
      name: "showInMarquee",
      title: "Show in the client logo marquee",
      type: "boolean",
      group: "content",
      initialValue: true,
    }),
  ],
  preview: {
    select: { title: "name", media: "logo", placeholder: "placeholder", ok: "logoPermission" },
    prepare: ({ title, media, placeholder, ok }) => ({
      title: todoTitle(title, placeholder),
      subtitle: ok ? "Logo approved" : "No logo permission yet",
      media,
    }),
  },
});

export const testimonial = defineType({
  name: "testimonial",
  title: "Testimonial",
  type: "document",
  groups: [{ name: "content", title: "Content", default: true }, statusGroup],
  fields: [
    ...placeholderFields,
    defineField({
      name: "quote",
      type: "text",
      rows: 4,
      group: "content",
      validation: (r) => r.required().max(400),
    }),
    defineField({ name: "name", type: "string", group: "content", validation: (r) => r.required() }),
    defineField({
      name: "title",
      title: "Job title",
      type: "string",
      group: "content",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "company",
      type: "reference",
      to: [{ type: "client" }],
      group: "content",
      validation: (r) => r.required(),
    }),
    imageWithAlt("photo", "Photo"),
    defineField({
      name: "approved",
      title: "Approved by the client for publication",
      type: "boolean",
      group: "content",
      initialValue: false,
      description: "Unapproved testimonials never appear on the site.",
    }),
  ],
  preview: {
    select: {
      quote: "quote",
      name: "name",
      company: "company.name",
      media: "photo",
      placeholder: "placeholder",
    },
    prepare: ({ quote, name, company, media, placeholder }) => ({
      title: todoTitle(name, placeholder),
      subtitle: [company, quote?.slice(0, 60)].filter(Boolean).join(" · "),
      media,
    }),
  },
});
