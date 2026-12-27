import NextImage from "next/image";
import type { Img, Media as MediaT } from "@/lib/content/types";
import { Image } from "@/lib/sanity/image";
import { cn } from "@/lib/utils/cn";
import { Artwork } from "./Artwork";
import { LoopVideo } from "./LoopVideo";

/**
 * Fills its (relatively positioned, sized) parent with the best available media:
 * Mux loop → Sanity image → bundled portfolio image → generated artwork.
 */
export function Picture({
  image,
  sizes,
  priority,
  className,
}: {
  image: Img;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  if (image.src) {
    // Staged work: the backdrop fills any frame ratio, the work (shadows baked in) is never cropped.
    if (image.scene)
      return (
        <span className="absolute inset-0 block">
          <NextImage
            src={image.scene}
            alt=""
            fill
            sizes={sizes}
            placeholder="blur"
            className="object-cover"
          />
          <span className="absolute inset-[4%]">
            <NextImage
              src={image.src}
              alt={image.alt}
              fill
              sizes={sizes}
              preload={priority}
              fetchPriority={priority ? "high" : undefined}
              className={cn("object-contain", className)}
            />
          </span>
        </span>
      );
    if (image.fit === "contain")
      return (
        <span
          className={cn(
            "absolute inset-0 block",
            image.backdrop === "dark"
              ? "studio-dark"
              : image.backdrop === "none"
                ? undefined
                : "studio-light",
          )}
        >
          {/* Inset in % keeps the same air on every side at any frame ratio. */}
          <span className="absolute inset-[7%]">
            <NextImage
              src={image.src}
              alt={image.alt}
              fill
              sizes={sizes}
              preload={priority}
              fetchPriority={priority ? "high" : undefined}
              className={cn("object-contain studio-shadow", className)}
            />
          </span>
        </span>
      );
    return (
      <NextImage
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        preload={priority}
        fetchPriority={priority ? "high" : undefined}
        placeholder="blur"
        className={cn("object-cover", className)}
      />
    );
  }
  if (image.source)
    return (
      <Image
        src={image.source}
        alt={image.alt}
        fill
        sizes={sizes}
        preload={priority}
        placeholder={image.lqip ? "blur" : "empty"}
        className={cn("object-cover", className)}
      />
    );
  return (
    <Artwork
      art={image.art ?? { seed: image.alt || "art", tone: "graphite" }}
      label={image.alt}
      className={cn("absolute inset-0", className)}
    />
  );
}

export function MediaFill({
  media,
  sizes,
  priority,
  className,
  still,
}: {
  media: MediaT;
  sizes: string;
  priority?: boolean;
  className?: string;
  /** Picture only, no clip: for thumbnails and previews too small to be worth a video download. */
  still?: boolean;
}) {
  return (
    <>
      <Picture image={media.image} sizes={sizes} priority={priority} className={className} />
      {!still && (media.muxPlaybackId || media.video) && (
        <LoopVideo
          playbackId={media.muxPlaybackId}
          src={media.video}
          audio={media.audio}
          label={media.image.alt}
          className={cn("absolute inset-0 size-full object-cover", className)}
        />
      )}
    </>
  );
}
