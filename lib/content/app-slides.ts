import food from "@/assets/work/food-delivery-app/phone.webp";
import hallelujah from "@/assets/work/hallelujah-challenge/app.webp";
import purplepay from "@/assets/work/purplepay/app.webp";
import qube from "@/assets/work/qube-mfb/app.webp";
import type { AppSlide } from "@/components/sections/AppShowcase";

/** Phones for the auto-switching app showcase. Kept small so client bundles import only these. */
export const APP_SLIDES: AppSlide[] = [
  {
    name: "Hallelujah Challenge",
    line: "Live worship sessions, replays and news, one tap away.",
    href: "/work/hallelujah-challenge",
    src: hallelujah,
    alt: "Hallelujah Challenge app home screen: Welcome to your altar of praise, with a Join live button",
  },
  {
    name: "Qube Microfinance Bank",
    line: "Onboarding and account management for a microfinance bank.",
    href: "/work/qube-mfb",
    src: qube,
    alt: "Qube app welcome screen: Do more with your money",
  },
  {
    name: "Purplepay",
    line: "Dollar and naira wallets, with nine shortcuts under one thumb.",
    href: "/work/purplepay",
    src: purplepay,
    alt: "Purplepay app home with dollar and naira wallets and a grid of actions",
  },
  {
    name: "Food delivery app",
    line: "Restaurant pages, group orders and one-tap reorder.",
    href: "/work/food-delivery-app",
    src: food,
    alt: "Food delivery app restaurant page with delivery fee, time and dishes",
  },
];
