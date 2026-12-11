import { defineField, defineType } from "sanity";

/** Image + alt + optional caption. */
export const figure = defineType({
  name: "figure",
  title: "Image",
  type: "image",
  options: { hotspot: true },
  fields: [
    defineField({
      name: "alt",
      title: "Alt text",
      type: "string",
      description: "Written by a person (brief §9.3).",
      validation: (r) => r.required(),
    }),
    defineField({ name: "caption", title: "Caption", type: "string" }),
  ],
  preview: { select: { title: "caption", subtitle: "alt", media: "asset" } },
});

/**
 * Hero/feature media. Image is always required (poster + fallback).
 * Video plays from Mux by playback id; Phase 5 adds the Mux uploader to the Studio.
 */
export const media = defineType({
  name: "media",
  title: "Media",
  type: "object",
  fields: [
    defineField({ name: "image", title: "Image or poster", type: "figure", validation: (r) => r.required() }),
    defineField({
      name: "muxPlaybackId",
      title: "Mux video playback ID",
      type: "string",
      description: "Optional. When set, the video plays muted and looped, with the image as its poster.",
    }),
    defineField({
      name: "hasSpeech",
      title: "Video has speech",
      type: "boolean",
      initialValue: false,
      description: "Videos with speech need captions (WCAG).",
      hidden: ({ parent }) => !parent?.muxPlaybackId,
    }),
  ],
  preview: { select: { title: "image.alt", media: "image.asset" } },
});

export const seo = defineType({
  name: "seo",
  title: "SEO",
  type: "object",
  options: { collapsible: true, collapsed: true },
  fields: [
    defineField({
      name: "title",
      title: "Search title",
      type: "string",
      validation: (r) => r.max(60).warning("Keep under 60 characters"),
    }),
    defineField({
      name: "description",
      title: "Search description",
      type: "text",
      rows: 3,
      validation: (r) => r.max(160).warning("Keep under 160 characters"),
    }),
    defineField({
      name: "ogImage",
      title: "Social share image",
      type: "image",
      description: "1200 × 630. Leave empty to auto-generate.",
    }),
  ],
});

export const stat = defineType({
  name: "stat",
  title: "Stat",
  type: "object",
  fields: [
    defineField({
      name: "value",
      title: "Value",
      type: "string",
      description: 'e.g. "+212%" or "38"',
      validation: (r) => r.required(),
    }),
    defineField({
      name: "label",
      title: "Label",
      type: "string",
      description: 'e.g. "online sales in 90 days"',
      validation: (r) => r.required(),
    }),
  ],
  preview: { select: { title: "value", subtitle: "label" } },
});
