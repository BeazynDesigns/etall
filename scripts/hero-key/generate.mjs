// Generic service images for the hero keyhole (HeroKey.tsx): two per pillar, generated with
// OpenAI images, then sized to WebP in assets/hero-key. Illustrative only: they show the kind of
// work, never a client's, so nothing here is presented as a real project.
//
//   node scripts/hero-key/generate.mjs            # generate any missing originals, then build
//   node scripts/hero-key/generate.mjs --only=a,b # regenerate these originals
//
// Needs OPENAI_API_KEY in .env.local (git-ignored).
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "../..");
const ORIG = path.join(import.meta.dirname, "originals");
const OUT = path.join(ROOT, "assets/hero-key");

const env = fs.readFileSync(path.join(ROOT, ".env.local"), "utf8");
const KEY = env.match(/^OPENAI_API_KEY=(.+)$/m)?.[1]?.trim();
if (!KEY) throw new Error("OPENAI_API_KEY missing from .env.local");

const STYLE =
  "Photorealistic editorial photograph for a premium creative studio's website. Cinematic low-key " +
  "lighting, deep near-black shadows, warm amber and magenta accent light, shallow depth of field, " +
  "50mm lens, rich but natural colour, contemporary Lagos, Nigeria. Portrait composition with the " +
  "main subject in the centre and upper half of the frame (it is seen through a keyhole-shaped " +
  "window). Absolutely no text, letters, numbers, words, logos or watermarks anywhere: every " +
  "screen, sign, card and package is blank or shows abstract shapes only.";

export const SHOTS = {
  "brand-identity":
    "A flat-lay of a fresh brand identity kit on a dark slate desk: stacked blank business cards, a " +
    "blank letterhead, colour swatch cards in amber, orange and magenta, a small embossed abstract " +
    "emblem on a kraft box, a brass fountain pen. Overhead angle, slightly tilted.",
  "brand-packaging":
    "Premium product packaging prototypes on a stone plinth in a dark studio: a matte box, a glass " +
    "bottle and a stand-up pouch, all wrapped in abstract geometric graphics in an amber-to-magenta " +
    "gradient, soft rim light, subtle reflections.",
  "exposure-billboard":
    "A towering digital billboard above a busy Lagos expressway at blue hour, showing bold abstract " +
    "amber-to-magenta gradient artwork; yellow danfo buses and motion-blurred traffic light trails " +
    "below, palm trees and city lights.",
  "exposure-content":
    "Behind the scenes of a content shoot in a Lagos studio: a cinema camera on a rig in the " +
    "foreground seen over the operator's shoulder (face not visible), an out-of-focus model under a " +
    "magenta-tinted key light, a ring light glowing, haze in the air.",
  "technology-web":
    "A developer's desk at night: a laptop showing an abstract dark-mode website layout made of " +
    "gradient shapes and blocks, a second monitor with blurred coloured code-like lines, a warm desk " +
    "lamp, city lights through the window as bokeh.",
  "technology-app":
    "Close-up of a hand holding a modern smartphone that shows a sleek abstract app interface of " +
    "cards and charts in amber and magenta, a Lagos street café softly blurred behind, evening light.",
};

const only = process.argv.find((a) => a.startsWith("--only="))?.slice(7).split(",");
fs.mkdirSync(ORIG, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

async function generate(name) {
  const res = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "gpt-image-2",
      prompt: `${SHOTS[name]}\n\n${STYLE}`,
      size: "1024x1536",
      quality: "high",
      n: 1,
    }),
  });
  if (!res.ok) throw new Error(`${name}: ${res.status} ${await res.text()}`);
  const { data } = await res.json();
  fs.writeFileSync(path.join(ORIG, `${name}.png`), Buffer.from(data[0].b64_json, "base64"));
  console.log("generated", name);
}

const todo = Object.keys(SHOTS).filter(
  (n) => (only ? only.includes(n) : !fs.existsSync(path.join(ORIG, `${n}.png`))),
);
await Promise.all(todo.map(generate));

for (const name of Object.keys(SHOTS)) {
  const src = path.join(ORIG, `${name}.png`);
  if (!fs.existsSync(src)) continue;
  await sharp(src)
    .resize(800, 1200, { fit: "cover" })
    .webp({ quality: 80 })
    .toFile(path.join(OUT, `${name}.webp`));
}
console.log("built", fs.readdirSync(OUT).join(", "));
