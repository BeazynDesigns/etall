import type { Testimonial } from "./types";

/**
 * CLIENT TESTIMONIALS, bundled until Sanity holds them. Publish only words the client has approved
 * in writing, with their name, role, company and (ideally) a photo.
 *
 * `project` is the case study slug the quote belongs to (lib/content/portfolio.ts): the quote then
 * appears on that case study as well as on the home page.
 *
 * Example shape (do not publish until approved):
 *   { quote: "…", name: "Full name", title: "Role", company: "Company", project: "hallelujah-challenge" }
 */
export const TESTIMONIALS: (Testimonial & { project?: string })[] = [];
