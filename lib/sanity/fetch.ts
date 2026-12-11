import { cacheLife, cacheTag } from "next/cache";
import type { QueryParams } from "next-sanity";
import { client } from "./client";

/**
 * Cached Sanity fetch. Results are cached until the Sanity webhook
 * (app/api/revalidate) expires their tags on publish.
 *
 * Tag convention: the document type (e.g. "caseStudy"), plus "caseStudy:<slug>" for single docs.
 * Returns null when Sanity isn't connected, so pages fall back gracefully.
 */
export async function sanityFetch<const Q extends string>({
  query,
  params = {},
  tags,
}: {
  query: Q;
  params?: QueryParams;
  tags: string[];
}) {
  "use cache";
  cacheLife("max");
  cacheTag("sanity", ...tags);
  if (!client) return null;
  return client.fetch(query, params);
}
