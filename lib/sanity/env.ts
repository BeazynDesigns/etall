/** Sanity connection settings. The site renders from lib/site.ts fallbacks until these are set. */
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
export const apiVersion = "2026-12-01";
export const studioBasePath = "/studio-admin";

/** Sanity project ids are lowercase alphanumerics and dashes. */
export const isSanityConfigured = /^[a-z0-9-]+$/.test(projectId);
