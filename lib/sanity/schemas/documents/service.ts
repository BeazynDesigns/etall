import { defineArrayMember, defineField, defineType } from "sanity";
import { SERVICE_SLUGS } from "../../constants";
import { placeholderFields, statusGroup, todoTitle } from "../shared";

/** Brief §5.4. Five services; Make is the Beazify-powered one. */
export const service = defineType({
  name: "service",
  title: "Service",
  type: "document",
  groups: [{ name: "content", title: "Content", default: true }, { name: "meta", title: "SEO" }, statusGroup],
  fields: [
    ...placeholderFields,
    defineField({ name: "title", type: "string", group: "content", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      type: "slug",
      group: "content",
      description: `One of: ${SERVICE_SLUGS.join(", ")}`,
      validation: (r) =>
        r
          .required()
          .custom((s) =>
            s?.current && !(SERVICE_SLUGS as readonly string[]).includes(s.current)
              ? `Use one of ${SERVICE_SLUGS.join(", ")}`
              : true,
          ),
    }),
    defineField({ name: "order", type: "number", group: "content", validation: (r) => r.required() }),
    defineField({
      name: "promise",
      title: "One-line promise",
      type: "string",
      group: "content",
      validation: (r) => r.required().max(90),
    }),
    defineField({ name: "problem", title: "The problem it solves", type: "simpleText", group: "content" }),
    defineField({
      name: "deliverables",
      type: "array",
      group: "content",
      of: [defineArrayMember({ type: "string" })],
      validation: (r) => r.min(3),
    }),
    defineField({
      name: "timeline",
      title: "Typical timeline",
      type: "string",
      group: "content",
      description: 'e.g. "3–6 weeks"',
    }),
    defineField({
      name: "startingPrice",
      title: "Engagements from (USD)",
      type: "number",
      group: "content",
      description: "Published range only. Signal quotes this and nothing more specific.",
    }),
    defineField({
      name: "processSteps",
      title: "Process",
      type: "array",
      group: "content",
      description: "Discover, Define, Design & Build, Launch & Grow, described for this service.",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "title", type: "string", validation: (r) => r.required() }),
            defineField({ name: "body", type: "text", rows: 2 }),
          ],
        }),
      ],
      validation: (r) => r.max(4),
    }),
    defineField({
      name: "poweredByBeazify",
      title: "Powered by Beazify",
      type: "boolean",
      group: "content",
      initialValue: false,
      description: "Uses Beazify colors and links through to beazify.com.",
    }),
    defineField({ name: "seo", type: "seo", group: "meta" }),
  ],
  orderings: [{ title: "Order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: {
    select: { title: "title", subtitle: "promise", placeholder: "placeholder" },
    prepare: ({ title, subtitle, placeholder }) => ({ title: todoTitle(title, placeholder), subtitle }),
  },
});
