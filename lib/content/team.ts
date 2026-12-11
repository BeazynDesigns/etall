import francis from "@/assets/team/francis-benjamin.webp";
import olamide from "@/assets/team/olamide-tosin.webp";
import ruth from "@/assets/team/ruth-chiekezie.webp";
import samson from "@/assets/team/samson-steve.webp";
import type { TeamMember } from "./types";

/**
 * REAL TEAM, bundled so the Studio page shows the team in production until Sanity has team
 * members. Portraits: scripts/team-portraits/build.mjs (real photos, shared studio backdrop).
 * Bios and LinkedIn links are left out until each person supplies them.
 */
export const TEAM: TeamMember[] = [
  {
    name: "Samson Steve",
    slug: "samson-steve",
    role: "Founder & CEO",
    photo: { src: samson, fit: "cover", alt: "Samson Steve, Founder and CEO of Beazyn" },
  },
  {
    name: "Ruth Chiekezie",
    slug: "ruth-chiekezie",
    role: "Head of Operations",
    photo: { src: ruth, fit: "cover", alt: "Ruth Chiekezie, Head of Operations at Beazyn" },
  },
  {
    name: "Francis Benjamin",
    slug: "francis-benjamin",
    role: "Chief Technology Officer",
    photo: { src: francis, fit: "cover", alt: "Francis Benjamin, Chief Technology Officer at Beazyn" },
  },
  {
    name: "Olamide Tosin",
    slug: "olamide-tosin",
    role: "Lead Mobile Engineer",
    photo: { src: olamide, fit: "cover", alt: "Olamide Tosin, Lead Mobile Engineer at Beazyn" },
  },
];
