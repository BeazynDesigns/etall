import { defineField } from "sanity";

/**
 * Every document carries a placeholder switch. Public queries exclude placeholders,
 * so seeded TODO content can live in the CMS without ever reaching the site.
 */
export const placeholderFields = [
  defineField({
    name: "placeholder",
    title: "This is a placeholder",
    type: "boolean",
    group: "status",
    initialValue: false,
    description:
      "Placeholders never appear on the live site. Switch this off once the content is real and approved.",
  }),
  defineField({
    name: "placeholderNote",
    title: "What's missing",
    type: "text",
    rows: 3,
    group: "status",
    hidden: ({ document }) => !document?.placeholder,
  }),
];

export const statusGroup = { name: "status", title: "Status" };

/** Prefix list titles so placeholders are obvious in the Studio. */
export const todoTitle = (title: string | undefined, placeholder: boolean | undefined) =>
  `${placeholder ? "TODO · " : ""}${title ?? "Untitled"}`;

/** Image with required, human-written alt text (brief §9.3). */
export const imageWithAlt = (
  name: string,
  title: string,
  opts: { required?: boolean; description?: string } = {},
) =>
  defineField({
    name,
    title,
    type: "image",
    description: opts.description,
    options: { hotspot: true },
    fields: [
      defineField({
        name: "alt",
        title: "Alt text",
        type: "string",
        description:
          "Describe what the image shows for people who can't see it. Written by a person, not generated.",
        validation: (r) =>
          r.custom((alt, ctx) => {
            const parent = ctx.parent as { asset?: unknown } | undefined;
            return parent?.asset && !alt ? "Alt text is required" : true;
          }),
      }),
    ],
    validation: opts.required ? (r) => r.required() : undefined,
  });
