/**
 * Stages real website screenshots on an AI-generated backdrop (OpenAI gpt-image-2, 2026-12-11).
 * The client's work is pasted pixel for pixel from crops/; only the backdrop, the browser frame
 * and the shadows are new. originals/ holds the images these replaced.
 * Run from beazyn-web: node scripts/web-mockups/stage.mjs
 */
import { createRequire } from "node:module";
const sharp = createRequire(process.cwd() + "/package.json")("sharp");
const S = "scripts/web-mockups";
const W = 1600,
  H = 1067;

const svg = (w, h, body) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`);

/** A quiet, light browser window around real content. Returns {buf,w,h}. */
async function browser(contentPath, { width, url, maxH, dark = false }) {
  const meta = await sharp(contentPath).metadata();
  const scale = width / meta.width;
  let ch = Math.round(meta.height * scale);
  const content = await sharp(contentPath)
    .resize({ width, height: ch, kernel: scale > 1 ? "lanczos3" : "mitchell" })
    .extract({ left: 0, top: 0, width, height: Math.min(ch, maxH ?? ch) })
    .toBuffer();
  ch = Math.min(ch, maxH ?? ch);
  const bar = 40,
    r = 12,
    h = bar + ch;
  const barFill = dark ? "#2a2a2e" : "#f3f1ec",
    line = dark ? "#3a3a3f" : "#e2ded6";
  const pill = dark ? "#1f1f23" : "#ffffff",
    txt = dark ? "#a1a1a6" : "#6e6e73";
  const dots = [0, 1, 2]
    .map(
      (i) => `<circle cx="${22 + i * 18}" cy="${bar / 2}" r="5.5" fill="${dark ? "#4a4a50" : "#d9d5cd"}"/>`,
    )
    .join("");
  const pw = Math.min(380, width * 0.42);
  const frame = svg(
    width,
    h,
    `
    <rect width="${width}" height="${h}" rx="${r}" fill="${barFill}"/>
    ${dots}
    <rect x="${(width - pw) / 2}" y="9" width="${pw}" height="${bar - 18}" rx="${(bar - 18) / 2}" fill="${pill}"/>
    <text x="${width / 2}" y="${bar / 2 + 4.5}" text-anchor="middle" font-family="Helvetica, Arial" font-size="12.5" fill="${txt}">${url}</text>
    <rect y="${bar - 1}" width="${width}" height="1" fill="${line}"/>`,
  );
  const mask = svg(width, h, `<rect width="${width}" height="${h}" rx="${r}" fill="#fff"/>`);
  const buf = await sharp(frame)
    .composite([
      { input: content, top: bar, left: 0 },
      { input: mask, blend: "dest-in" },
    ])
    .png()
    .toBuffer();
  return { buf, w: width, h };
}

/** Cuts a device photo out of a near-white background by flood-filling from the edges. */
async function cutout(path, crop) {
  const { data, info } = await sharp(path)
    .extract(crop)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const bg = (i) =>
    data[i] > 222 &&
    data[i + 1] > 222 &&
    data[i + 2] > 222 &&
    Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]) < 22;
  const seen = new Uint8Array(w * h),
    q = [];
  for (let x = 0; x < w; x++) q.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) q.push(y * w, y * w + w - 1);
  while (q.length) {
    const p = q.pop();
    if (seen[p]) continue;
    seen[p] = 1;
    if (!bg(p * 4)) continue;
    data[p * 4 + 3] = 0;
    const x = p % w,
      y = (p / w) | 0;
    if (x > 0) q.push(p - 1);
    if (x < w - 1) q.push(p + 1);
    if (y > 0) q.push(p - w);
    if (y < h - 1) q.push(p + w);
  }
  // Soften the cut edge a touch.
  const alpha = await sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .extractChannel(3)
    .blur(0.8)
    .toBuffer();
  const rgb = await sharp(data, { raw: { width: w, height: h, channels: 4 } })
    .removeAlpha()
    .toBuffer();
  return sharp(rgb, { raw: { width: w, height: h, channels: 3 } })
    .joinChannel(alpha, { raw: { width: w, height: h, channels: 1 } })
    .png()
    .toBuffer();
}

/** Two-layer shadow (wide ambient + tight contact) for any alpha shape. */
async function shadow(buf, { dark = false } = {}) {
  const m = await sharp(buf).metadata();
  const pad = 140;
  const a = await sharp(buf).extractChannel(3).toBuffer();
  const make = async (blur, op) => {
    const solid = await sharp({
      create: { width: m.width, height: m.height, channels: 3, background: dark ? "#000" : "#3b2f1e" },
    })
      .joinChannel(await sharp(a).linear(op, 0).toBuffer())
      .png()
      .toBuffer();
    return sharp(solid)
      .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .blur(blur)
      .png()
      .toBuffer();
  };
  return { wide: await make(46, dark ? 0.55 : 0.26), tight: await make(7, dark ? 0.5 : 0.18), pad };
}

/**
 * Writes the foreground only: the windows and devices with their shadows on a transparent
 * canvas, trimmed. The site lays it over the AI backdrop (assets/work/shared/backdrop-*.webp),
 * so the backdrop can fill any frame ratio while the work is never cropped.
 */
async function stage(bgFile, items, out, { dark = false } = {}) {
  const M = 200; // room for shadows past the layout box
  const layers = [];
  for (const it of items) {
    const sh = await shadow(it.buf, { dark });
    layers.push(
      { input: sh.wide, left: M + it.x - sh.pad, top: M + it.y - sh.pad + 34 },
      { input: sh.tight, left: M + it.x - sh.pad, top: M + it.y - sh.pad + 6 },
      { input: it.buf, left: M + it.x, top: M + it.y },
    );
  }
  const flat = await sharp({
    create: { width: W + 2 * M, height: H + 2 * M, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite(layers)
    .png()
    .toBuffer();
  const info = await sharp(flat)
    .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 })
    .webp({ quality: 88, alphaQuality: 80, effort: 6, smartSubsample: true })
    .toFile(out);
  console.log("wrote", out, `${info.width}x${info.height}`, `(backdrop: ${bgFile})`);
}

/** The backdrops themselves, sized for the web. */
for (const [src, out] of [
  ["warm-a.webp", "backdrop-warm.webp"],
  ["dark-a.webp", "backdrop-dark.webp"],
]) {
  await sharp(`${S}/backdrops/${src}`)
    .resize(W, H, { fit: "cover" })
    .webp({ quality: 80, effort: 6 })
    .toFile(`assets/work/shared/${out}`);
  console.log("wrote", `assets/work/shared/${out}`);
}

const O = "assets/work";

// AGC Courier: one browser window, centred, slightly high.
{
  const b = await browser(`${S}/crops/agc.png`, { width: 1180, url: "agccourier.com" });
  await stage(
    "warm-a.webp",
    [{ ...b, x: (W - b.w) / 2, y: Math.round((H - b.h) / 2) - 18 }],
    `${O}/agc-courier/website.webp`,
  );
}

// Shoppers Warehouse: desktop window with the real app phone overlapping its lower right.
{
  const b = await browser(`${S}/crops/shopdesk2.png`, { width: 1140, url: "shopperswarehouse.com" });
  const phoneRaw = await cutout(`${S}/originals/orig-shoppers-warehouse.webp`, {
    left: 6,
    top: 132,
    width: 282,
    height: 654,
  });
  const phone = await sharp(phoneRaw).resize({ height: 640 }).png().toBuffer();
  const pm = await sharp(phone).metadata();
  const bx = Math.round((W - b.w) / 2) - 100,
    by = Math.round((H - b.h) / 2) - 60;
  await stage(
    "warm-a.webp",
    [
      { ...b, x: bx, y: by },
      {
        buf: phone,
        w: pm.width,
        h: pm.height,
        x: bx + b.w - Math.round(pm.width * 0.42),
        y: by + b.h - pm.height + 110,
      },
    ],
    `${O}/shoppers-warehouse/web-and-app.webp`,
  );
}

// The Soup Bay: the long page is tall, so show it as two windows: the top of the page and the
// menu further down, overlapping.
{
  const page = `${S}/crops/soup.png`;
  const top = await sharp(page).extract({ left: 0, top: 0, width: 515, height: 386 }).png().toBuffer();
  const mid = await sharp(page).extract({ left: 0, top: 386, width: 510, height: 318 }).png().toBuffer();
  const a = await browser(top, { width: 900, url: "thesoupbay.com" });
  const b = await browser(mid, { width: 640, url: "thesoupbay.com" });
  await stage(
    "warm-a.webp",
    [
      { ...a, x: 190, y: 150 },
      { ...b, x: 790, y: 400 },
    ],
    `${O}/the-soup-bay/website.webp`,
  );
}

// Mixengen: dark card, so a dark backdrop and a dark window chrome.
{
  const b = await browser(`${S}/crops/mix2.png`, { width: 1180, url: "Mixengen · Admin", dark: true });
  await stage(
    "dark-a.webp",
    [{ ...b, x: (W - b.w) / 2, y: Math.round((H - b.h) / 2) - 10 }],
    `${O}/mixengen/dashboard.webp`,
    { dark: true },
  );
}

/** A rounded card around real artwork, scaled to `width`. */
async function card(src, crop, width, r = 10) {
  const buf = await sharp(src).extract(crop).resize({ width, kernel: "lanczos3" }).png().toBuffer();
  const m = await sharp(buf).metadata();
  const mask = svg(
    m.width,
    m.height,
    `<rect width="${m.width}" height="${m.height}" rx="${r}" fill="#fff"/>`,
  );
  return {
    buf: await sharp(buf)
      .ensureAlpha()
      .composite([{ input: mask, blend: "dest-in" }])
      .png()
      .toBuffer(),
    w: m.width,
    h: m.height,
  };
}

// Growth: the real release artwork from the campaign slide (Peace Ige single cover, A Winner and
// Jesus Everywhere video thumbnails) as cards, without the slide's bullets and YouTube logo.
{
  const src = `${S}/originals/orig-music-campaign.webp`;
  const cover = await card(src, { left: 1130, top: 430, width: 366, height: 366 }, 600, 8);
  const winner = await card(src, { left: 18, top: 746, width: 494, height: 314 }, 640);
  const jesus = await card(src, { left: 533, top: 746, width: 509, height: 314 }, 640);
  await stage(
    "warm-a.webp",
    [
      { ...winner, x: 150, y: 170 },
      { ...jesus, x: 290, y: 520 },
      { ...cover, x: 850, y: 230 },
    ],
    `${O}/music-promotion/campaign.webp`,
  );
}

// Logo wall: the real logos cropped tight, with the flat grey board keyed out to white.
{
  const BG = [229, 231, 233];
  const { data, info } = await sharp(`${S}/originals/orig-logo-wall.webp`)
    .extract({ left: 200, top: 430, width: 1170, height: 540 })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const out = Buffer.alloc(data.length);
  for (let i = 0; i < data.length; i += info.channels) {
    // How far the pixel sits from the board colour decides how much logo it is.
    const d = Math.max(...[0, 1, 2].map((c) => Math.abs(data[i + c] - BG[c])));
    const a = Math.min(1, Math.max(0, (d - 4) / 40));
    for (let c = 0; c < 3; c++) {
      const fg = a > 0 ? (data[i + c] - BG[c] * (1 - a)) / a : 255;
      out[i + c] = Math.round(255 * (1 - a) + Math.min(255, Math.max(0, fg)) * a);
    }
  }
  const pad = 70;
  await sharp(out, { raw: { width: info.width, height: info.height, channels: info.channels } })
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: "#ffffff" })
    .webp({ quality: 90, effort: 6 })
    .toFile(`${O}/shared/logo-wall.webp`);
  console.log("wrote", `${O}/shared/logo-wall.webp`);
}
