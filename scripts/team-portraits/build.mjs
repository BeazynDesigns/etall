/**
 * Team portraits: each person is cut out of their own photo (macOS Vision person segmentation,
 * see seg.swift) and placed on one AI-generated studio backdrop (OpenAI gpt-image-2,
 * 2026-12-11), aligned on the eyes, scaled to the same face width and rendered in black and white. Skin tones are left as
 * photographed (exposure is never normalised across people); `gain` only corrects a dim photo.
 * Edge colours are rebuilt from inside the matte so no old background fringes the cut-out.
 * The people themselves are their real photos; only the backdrop is generated.
 *
 * Inputs in scripts/team-portraits/src: <slug>.<ext>, <slug>-mask.png and <slug>.json
 * (from `seg <photo> <slug>-mask.png > <slug>.json`). Run from beazyn-web:
 *   node scripts/team-portraits/build.mjs
 */
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
const sharp = createRequire(process.cwd() + "/package.json")("sharp");

const D = "scripts/team-portraits";
const W = 800,
  H = 1000;
const FACE_W = 400; // face box width in the frame
const EYES = { x: W / 2, y: 440 }; // eye line

const PEOPLE = [
  { slug: "samson-steve", src: "samson.jpg", gain: 1 },
  { slug: "ruth-chiekezie", src: "ruth.jpg", gain: 1, choke: 0.5, band: 6 },
  { slug: "francis-benjamin", src: "francis.jpg", gain: 1.06 },
  { slug: "olamide-tosin", src: "olamide.png", gain: 1 },
];

/**
 * Rebuilds colour along the matte edge from the subject's interior (normalised convolution:
 * blur(rgb·a) / blur(a)), so a dark or white studio wall doesn't show as a halo.
 */
async function defringe(rgb, matte, w, h, band = 0) {
  const c = await sharp(rgb).removeAlpha().toColourspace("srgb").raw().toBuffer();
  const a = await sharp(matte).extractChannel(0).raw().toBuffer();
  if (c.length !== w * h * 3 || a.length !== w * h)
    throw new Error(`unexpected buffers ${c.length} ${a.length}`);
  // "Interior" is the matte eroded by `band` px: edges this deep get rebuilt colour.
  const inner = band
    ? await sharp(a, { raw: { width: w, height: h, channels: 1 } })
        .blur(band)
        .linear(2, -255)
        .extractChannel(0)
        .raw()
        .toBuffer()
    : a;
  // Normalised convolution, colour and weight blurred as separate plain images (a 4th channel
  // would be treated as alpha and premultiplied by sharp).
  const pre = Buffer.alloc(w * h * 3),
    wt = Buffer.alloc(w * h);
  for (let i = 0; i < w * h; i++) {
    const k = inner[i] >= 250 ? 1 : 0; // interior only
    for (let ch = 0; ch < 3; ch++) pre[i * 3 + ch] = c[i * 3 + ch] * k;
    wt[i] = 255 * k;
  }
  const sigma = 4 + band * 2;
  const bc = await sharp(pre, { raw: { width: w, height: h, channels: 3 } })
    .blur(sigma)
    .raw()
    .toBuffer();
  const bw = await sharp(wt, { raw: { width: w, height: h, channels: 1 } })
    .blur(sigma)
    .extractChannel(0)
    .raw()
    .toBuffer();
  const out = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const ai = inner[i] / 255,
      wb = bw[i] / 255;
    // Inside: the photo as is. Toward the edge: the interior colour spread outward.
    const t = ai >= 0.98 || wb < 0.004 ? 0 : 1 - ai;
    for (let ch = 0; ch < 3; ch++) {
      const fill = wb >= 0.004 ? Math.min(255, bc[i * 3 + ch] / wb) : c[i * 3 + ch];
      out[i * 4 + ch] = Math.round(c[i * 3 + ch] * (1 - t) + fill * t);
    }
    out[i * 4 + 3] = a[i];
  }
  return sharp(out, { raw: { width: w, height: h, channels: 4 } })
    .png()
    .toBuffer();
}

const backdrop = await sharp(`${D}/src/backdrop.webp`)
  .resize(W, H, { fit: "cover" })
  .removeAlpha()
  .toBuffer();

for (const p of PEOPLE) {
  const base = p.src.replace(/\.\w+$/, "");
  const meta = JSON.parse(await readFile(`${D}/src/${base}.json`, "utf8"));
  const fw = meta.face[2];
  const ex = (meta.leye[0] + meta.reye[0]) / 2,
    ey = (meta.leye[1] + meta.reye[1]) / 2;
  const s = FACE_W / fw;
  const sw = Math.round(meta.w * s),
    sh = Math.round(meta.h * s);
  const left = Math.round(EYES.x - ex * s),
    top = Math.round(EYES.y - ey * s);

  const person = await sharp(`${D}/src/${p.src}`)
    .removeAlpha()
    .resize(sw, sh, { kernel: "lanczos3" })
    .modulate({ brightness: p.gain, saturation: 0.96 })
    .toBuffer();
  // Choke the matte a touch so none of the old background fringes the hair and shoulders.
  const matte = await sharp(`${D}/src/${base}-mask.png`)
    .greyscale()
    .resize(sw, sh)
    .blur(1.2)
    .linear(1.5, -(p.choke ?? 0.32) * 255)
    .toBuffer();
  const cut = await defringe(person, matte, sw, sh, p.band);

  // Place on the frame (crop whatever falls outside).
  const l = Math.max(0, -left),
    t = Math.max(0, -top);
  const part = await sharp(cut)
    .extract({
      left: l,
      top: t,
      width: Math.min(sw - l, W - Math.max(left, 0)),
      height: Math.min(sh - t, H - Math.max(top, 0)),
    })
    .toBuffer();
  const colour = await sharp(backdrop)
    .composite([{ input: part, left: Math.max(left, 0), top: Math.max(top, 0) }])
    .toBuffer();
  // Black and white for one consistent look; a gentle S-curve keeps it from going flat.
  const info = await sharp(colour)
    .greyscale()
    .linear(1.08, -10)
    .webp({ quality: 86, effort: 6 })
    .toFile(`assets/team/${p.slug}.webp`);
  console.log(
    p.slug,
    `scale ${s.toFixed(2)}`,
    `gain ${p.gain}`,
    `${info.width}x${info.height}`,
    `${Math.round(info.size / 1024)}K`,
    `bottom ${top + sh}`,
  );
}
