import { defineField, defineType } from "sanity";
import { placeholderFields, statusGroup, todoTitle } from "../shared";

/** Open roles for /studio/careers (JobPosting structured data). */
export const jobRole = defineType({
  name: "jobRole",
  title: "Open role",
  type: "document",
  groups: [{ name: "content", title: "Content", default: true }, statusGroup],
  fields: [
    ...placeholderFields,
    defineField({ name: "title", type: "string", group: "content", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      type: "slug",
      group: "content",
      options: { source: "title" },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "employmentType",
      type: "string",
      group: "content",
      options: { list: ["Full-time", "Part-time", "Contract", "Internship"] },
      initialValue: "Full-time",
    }),
    defineField({ name: "location", type: "string", group: "content", initialValue: "Lagos or remote" }),
    defineField({
      name: "summary",
      type: "text",
      rows: 4,
      group: "content",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "applyUrl",
      title: "Apply link (or leave empty to apply by email)",
      type: "url",
      group: "content",
    }),
    defineField({ name: "postedAt", type: "date", group: "content" }),
    defineField({
      name: "open",
      title: "Accepting applications",
      type: "boolean",
      group: "content",
      initialValue: true,
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "location", placeholder: "placeholder" },
    prepare: ({ title, subtitle, placeholder }) => ({ title: todoTitle(title, placeholder), subtitle }),
  },
});
