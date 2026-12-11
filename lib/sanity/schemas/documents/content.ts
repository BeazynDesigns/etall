import { defineField, defineType } from "sanity";
import { ARTICLE_CATEGORIES, BEAZIFY_CATEGORIES } from "../../constants";
import { imageWithAlt, placeholderFields, statusGroup, todoTitle } from "../shared";

export const article = defineType({
  name: "article",
  title: "Insight",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "meta", title: "SEO and AI" },
    statusGroup,
  ],
  fields: [
    ...placeholderFields,
    defineField({
      name: "title",
      type: "string",
      group: "content",
      validation: (r) => r.required().max(110),
    }),
    defineField({
      name: "slug",
      type: "slug",
      group: "content",
      options: { source: "title", maxLength: 80 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "category",
      type: "string",
      group: "content",
      options: { list: [...ARTICLE_CATEGORIES] },
      initialValue: "article",
    }),
    defineField({
      name: "excerpt",
      type: "text",
      rows: 3,
      group: "content",
      validation: (r) => r.required().max(220),
    }),
    defineField({
      name: "author",
      type: "reference",
      to: [{ type: "teamMember" }],
      group: "content",
      validation: (r) => r.required(),
    }),
    defineField({ name: "publishedAt", type: "datetime", group: "content", validation: (r) => r.required() }),
    imageWithAlt("cover", "Cover image"),
    defineField({ name: "body", type: "blockContent", group: "content" }),
    defineField({
      name: "relatedServices",
      type: "array",
      group: "content",
      of: [{ type: "reference", to: [{ type: "service" }] }],
    }),
    defineField({ name: "tldr", title: "TL;DR", type: "text", rows: 3, group: "meta" }),
    defineField({ name: "seo", type: "seo", group: "meta" }),
  ],
  orderings: [{ title: "Newest", name: "publishedDesc", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: {
    select: {
      title: "title",
      author: "author.name",
      date: "publishedAt",
      media: "cover",
      placeholder: "placeholder",
    },
    prepare: ({ title, author, date, media, placeholder }) => ({
      title: todoTitle(title, placeholder),
      subtitle: [author, date?.slice(0, 10)].filter(Boolean).join(" · "),
      media,
    }),
  },
});

export const faq = defineType({
  name: "faq",
  title: "FAQ",
  type: "document",
  groups: [{ name: "content", title: "Content", default: true }, statusGroup],
  fields: [
    ...placeholderFields,
    defineField({ name: "question", type: "string", group: "content", validation: (r) => r.required() }),
    defineField({ name: "answer", type: "simpleText", group: "content", validation: (r) => r.required() }),
    defineField({
      name: "service",
      type: "reference",
      to: [{ type: "service" }],
      group: "content",
      description: "Leave empty for general studio FAQs.",
    }),
    defineField({ name: "order", type: "number", group: "content", initialValue: 100 }),
  ],
  preview: {
    select: { title: "question", service: "service.title", placeholder: "placeholder" },
    prepare: ({ title, service, placeholder }) => ({
      title: todoTitle(title, placeholder),
      subtitle: service ?? "General",
    }),
  },
});

/** Mirrors the Beazify catalog (Phase A: deep links). Phase B replaces this with live data. */
export const beazifyProduct = defineType({
  name: "beazifyProduct",
  title: "Beazify product",
  type: "document",
  groups: [{ name: "content", title: "Content", default: true }, statusGroup],
  fields: [
    ...placeholderFields,
    defineField({ name: "name", type: "string", group: "content", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      type: "slug",
      group: "content",
      description: "Must match the product slug on beazify.com.",
      validation: (r) => r.required(),
    }),
    defineField({ name: "short", title: "Spec line", type: "string", group: "content" }),
    defineField({
      name: "category",
      type: "string",
      group: "content",
      options: { list: [...BEAZIFY_CATEGORIES] },
    }),
    defineField({
      name: "startingPrice",
      title: "From (NGN)",
      type: "number",
      group: "content",
      description: "Price for the base quantity.",
    }),
    defineField({ name: "baseQty", title: "Base quantity", type: "number", group: "content" }),
    defineField({ name: "unit", type: "string", group: "content" }),
    defineField({ name: "turnaround", type: "string", group: "content" }),
    imageWithAlt("image", "Product image"),
    defineField({
      name: "featured",
      title: "Feature on Make pages",
      type: "boolean",
      group: "content",
      initialValue: false,
    }),
    defineField({ name: "order", type: "number", group: "content", initialValue: 100 }),
  ],
  orderings: [{ title: "Order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: {
    select: { title: "name", subtitle: "short", media: "image", placeholder: "placeholder" },
    prepare: ({ title, subtitle, media, placeholder }) => ({
      title: todoTitle(title, placeholder),
      subtitle,
      media,
    }),
  },
});
