import business_cards from "@/assets/beazify/business-cards.webp";
import round_stickers from "@/assets/beazify/round-stickers.webp";
import mugs from "@/assets/beazify/mugs.webp";
import postcards from "@/assets/beazify/postcards.webp";
import roll_up_banners from "@/assets/beazify/roll-up-banners.webp";
import a2_posters from "@/assets/beazify/a2-posters.webp";
import trifold_brochures from "@/assets/beazify/trifold-brochures.webp";
import id_cards from "@/assets/beazify/id-cards.webp";
import t_shirts from "@/assets/beazify/t-shirts.webp";
import paper_bags from "@/assets/beazify/paper-bags.webp";
import courier_bags from "@/assets/beazify/courier-bags.webp";
import greeting_cards from "@/assets/beazify/greeting-cards.webp";
import a5_flyers from "@/assets/beazify/a5-flyers.webp";
import custom_stickers from "@/assets/beazify/custom-stickers.webp";
import type { Img } from "./types";

/**
 * Product mockups from the Beazify site (beazify/public/mockups, resized to WebP), keyed by
 * product slug. Used when a product has no image in Sanity.
 */
export const BEAZIFY_IMAGE: Record<string, Img> = {
  "business-cards": {
    src: business_cards,
    fit: "cover",
    alt: "A stack of white business cards with a black card on top",
  },
  "round-stickers": {
    src: round_stickers,
    fit: "cover",
    alt: "Round gloss stickers reading hello and fresh, one peeling off",
  },
  mugs: { src: mugs, fit: "cover", alt: "A white ceramic mug printed with a bold brew logo" },
  postcards: {
    src: postcards,
    fit: "cover",
    alt: "A fan of printed postcards, one reading Hello from Lagos",
  },
  "roll-up-banners": {
    src: roll_up_banners,
    fit: "cover",
    alt: "A roll-up banner reading Show up big in a reception area",
  },
  "a2-posters": { src: a2_posters, fit: "cover", alt: "An A2 poster reading OPEN, clipped to a white wall" },
  "trifold-brochures": {
    src: trifold_brochures,
    fit: "cover",
    alt: "An open trifold brochure with photos and service text",
  },
  "id-cards": {
    src: id_cards,
    fit: "cover",
    alt: "A landscape ID card in a clear holder on a black lanyard",
  },
  "t-shirts": {
    src: t_shirts,
    fit: "cover",
    alt: "An off-white T-shirt with a round crew print on the chest",
  },
  "paper-bags": {
    src: paper_bags,
    fit: "cover",
    alt: "Kraft and white branded paper bags with rope handles",
  },
  "courier-bags": { src: courier_bags, fit: "cover", alt: "White and black printed courier bags" },
  "greeting-cards": {
    src: greeting_cards,
    fit: "cover",
    alt: "A folded thank-you greeting card with an envelope",
  },
  "a5-flyers": { src: a5_flyers, fit: "cover", alt: "A stack of A5 sale flyers reading -50%" },
  "custom-stickers": {
    src: custom_stickers,
    fit: "cover",
    alt: "A sheet of die-cut custom stickers in bold shapes",
  },
};
