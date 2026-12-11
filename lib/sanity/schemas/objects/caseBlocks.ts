import { defineArrayMember, defineField, defineType } from "sanity";

/** Modular blocks for the case study "Solution" section (brief §5.3, §9.2). */

export const imageBlock = defineType({
  name: "imageBlock",
  title: "Image",
  type: "object",
  fields: [
    defineField({ name: "image", type: "figure", validation: (r) => r.required() }),
    defineField({
      name: "width",
      type: "string",
      initialValue: "full",
      options: { list: ["full", "wide", "inset"], layout: "radio", direction: "horizontal" },
    }),
  ],
  preview: {
    select: { title: "image.caption", subtitle: "width", media: "image.asset" },
    prepare: (s) => ({ ...s, title: s.title ?? "Image" }),
  },
});

export const imagePair = defineType({
  name: "imagePair",
  title: "Image pair",
  type: "object",
  fields: [
    defineField({ name: "left", type: "figure", validation: (r) => r.required() }),
    defineField({ name: "right", type: "figure", validation: (r) => r.required() }),
  ],
  preview: { select: { media: "left.asset" }, prepare: (s) => ({ ...s, title: "Image pair" }) },
});

export const videoBlock = defineType({
  name: "videoBlock",
  title: "Video",
  type: "object",
  fields: [
    defineField({ name: "media", type: "media", validation: (r) => r.required() }),
    defineField({ name: "caption", type: "string" }),
  ],
  preview: {
    select: { media: "media.image.asset", title: "caption" },
    prepare: (s) => ({ ...s, title: s.title ?? "Video" }),
  },
});

export const deviceMockup = defineType({
  name: "deviceMockup",
  title: "Device mockup",
  type: "object",
  description: "Real UI screenshots, framed in a device on the page.",
  fields: [
    defineField({
      name: "device",
      type: "string",
      initialValue: "phone",
      options: { list: ["phone", "laptop", "tablet"], layout: "radio", direction: "horizontal" },
    }),
    defineField({
      name: "screens",
      type: "array",
      of: [defineArrayMember({ type: "figure" })],
      validation: (r) => r.min(1).max(3),
    }),
    defineField({ name: "caption", type: "string" }),
  ],
  preview: {
    select: { title: "device", media: "screens.0.asset" },
    prepare: (s) => ({ ...s, title: `Mockup · ${s.title}` }),
  },
});

export const beforeAfter = defineType({
  name: "beforeAfter",
  title: "Before / after",
  type: "object",
  fields: [
    defineField({ name: "before", type: "figure", validation: (r) => r.required() }),
    defineField({ name: "after", type: "figure", validation: (r) => r.required() }),
    defineField({ name: "caption", type: "string" }),
  ],
  preview: { select: { media: "after.asset" }, prepare: (s) => ({ ...s, title: "Before / after" }) },
});

export const quoteBlock = defineType({
  name: "quoteBlock",
  title: "Pull quote",
  type: "object",
  fields: [
    defineField({ name: "quote", type: "text", rows: 3, validation: (r) => r.required() }),
    defineField({ name: "attribution", type: "string" }),
  ],
  preview: { select: { title: "quote", subtitle: "attribution" } },
});

export const textBlock = defineType({
  name: "textBlock",
  title: "Text",
  type: "object",
  fields: [
    defineField({ name: "heading", type: "string" }),
    defineField({ name: "body", type: "simpleText" }),
  ],
  preview: { select: { title: "heading" }, prepare: (s) => ({ title: s.title ?? "Text" }) },
});

export const solutionBlockTypes = [
  "imageBlock",
  "imagePair",
  "videoBlock",
  "deviceMockup",
  "beforeAfter",
  "quoteBlock",
  "textBlock",
] as const;
