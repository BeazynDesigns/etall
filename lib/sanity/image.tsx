import { createImageUrlBuilder, type SanityImageSource } from "@sanity/image-url";
import { Image as SanityImage } from "next-sanity/image";
import type { ComponentProps } from "react";
import { dataset, projectId } from "./env";

const builder = createImageUrlBuilder({ projectId: projectId || "unconfigured", dataset });

/** URL builder for OG images, CSS backgrounds and anything outside next/image. */
export const urlFor = (source: SanityImageSource) => builder.image(source).auto("format");

/**
 * next/image backed by the Sanity image CDN (AVIF/WebP, crop + hotspot aware).
 * Alt text comes from the CMS; pass alt explicitly only to override.
 */
export function Image(props: Omit<ComponentProps<typeof SanityImage>, "projectId" | "dataset">) {
  return <SanityImage projectId={projectId} dataset={dataset} {...props} />;
}
