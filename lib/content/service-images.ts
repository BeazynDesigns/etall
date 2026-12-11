import logoWall from "@/assets/work/shared/logo-wall.webp";
import hcWebsite from "@/assets/work/hallelujah-challenge/website.webp";
import musicCampaign from "@/assets/work/music-promotion/campaign.webp";
import teamKits from "@/assets/work/team-kits/lineup.webp";
import mtnBags from "@/assets/work/merchandise/mtn-bags.webp";
import backdropWarm from "@/assets/work/shared/backdrop-warm.webp";
import type { Img, ServiceSlug } from "./types";

/**
 * Real work shown beside each service and on the Make page. Kept apart from portfolio.ts so
 * client components import only these few images. AI has no shipped project yet, so it
 * keeps its generated artwork.
 */
export const SERVICE_IMAGE: Partial<Record<ServiceSlug, Img>> = {
  brand: { src: logoWall, fit: "contain", alt: "A wall of logos designed by Beazyn" },
  digital: { src: hcWebsite, fit: "contain", alt: "Hallelujah Challenge website on a laptop" },
  growth: {
    src: musicCampaign,
    fit: "contain",
    scene: backdropWarm,
    alt: "Gospel release artwork: A Winner, Jesus Everywhere and Peace Ige's Our God Is Able",
  },
  make: { src: teamKits, fit: "contain", alt: "Team jerseys produced by Beazyn" },
};

export const GIFTING_IMAGE: Img = {
  src: mtnBags,
  fit: "contain",
  alt: "Branded backpack and lunch bag",
};
