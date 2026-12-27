/**
 * One-off: turns the source portfolio images into web-ready WebP files in assets/work/<project>/.
 * Cutouts keep their transparency (the page supplies the backdrop); empty margins are trimmed.
 * Run: node scripts/build-portfolio-images.mjs <attached-images-dir>
 * Sources: the attached top-portfolio set (1–27.png), the company-profile crops from the
 * previous build (~/Documents/Zoom/Sammm/Beazyn/public/images/work) and ~/Documents/beazyn/assets.
 */
import { access, mkdir, stat } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import sharp from "sharp";

const ATTACHED = process.argv[2];
if (!ATTACHED) throw new Error("Pass the folder holding 1.png … 27.png");
const PROFILE = path.join(homedir(), "Documents/Zoom/Sammm/Beazyn/public/images/work");
const LEGACY = path.join(homedir(), "Documents/beazyn/assets/img");
const OUT = path.resolve("assets/work");

const a = (n) => path.join(ATTACHED, `${n}.png`);
const DOWNLOADS = path.join(homedir(), "Downloads");
const p = (name) => path.join(PROFILE, `${name}-1600.webp`);
const l = (rel) => path.join(LEGACY, rel);

/** [source, project, file, options] */
const JOBS = [
  // Digital
  [a(18), "hallelujah-challenge", "app", { trim: true }],
  [a(19), "hallelujah-challenge", "website", { trim: true }],
  [a(23), "nathaniel-bassey", "website", { trim: true }],
  [p("nathaniel-bassey"), "nathaniel-bassey", "website-detail", {}],
  // The laptop alone: the mug and notebook beside it are cleared (see `keepCentred`).
  [a(26), "providusbank", "website", { trim: true, keepCentred: 553 }],
  [l("project/gallery-2.jpg"), "providusbank", "pages-perspective", {}],
  [a(20), "qube-mfb", "app", { trim: true }],
  [l("project/gallery-1.jpg"), "qube-mfb", "app-family", {}],
  [a(22), "purplepay", "app", { trim: true }],
  [a(21), "music-banq", "app", { trim: true }],
  // [
  //   a(24),
  //   "mixengen",
  //   "dashboard",
  //   {
  //     // Real user emails, usernames and the admin's handle are blurred before publishing.
  //     redact: [
  //       { left: 326, top: 398, width: 230, height: 296 },
  //       { left: 880, top: 248, width: 96, height: 30 },
  //     ],
  //     trim: true,
  //   },
  // ],
  [a(25), "food-delivery-app", "app", { trim: true }],
  // agc-courier/website, shoppers-warehouse/web-and-app, the-soup-bay/website and
  // mixengen/dashboard are now staged by scripts/web-mockups/stage.mjs; don't rebuild them here.
  [p("apps-strip"), "shared", "apps-strip", {}],
  // Brand, campaigns, environments
  [a(16), "rrs-lagos", "fleet", { trim: true }],
  [p("rrs-lagos"), "rrs-lagos", "identity", {}],
  [a(4), "lnsc-lagos", "uniform", { trim: true }],
  [p("lnsc-lagos"), "lnsc-lagos", "corps", {}],
  [p("this-is-lagos-gantry"), "this-is-lagos", "gantry", {}],
  [p("kiosk-branding"), "kiosk-branding", "kiosks", {}],
  [p("mtn-experience-centre"), "mtn-experience-centre", "render", {}],
  [p("event-branding-setup"), "event-set-up", "install", {}],
  [p("arena-event-setup"), "event-set-up", "arena", {}],
  [p("elax-water"), "elax-water", "social", {}],
  [l("project/gallery-4.jpg"), "elax-water", "website", {}],
  [l("project/b2.jpg"), "shared", "logo-wall", {}],
  // Media
  [a(17), "music-promotion", "peace-ige", { trim: true }],
  [a(27), "music-promotion", "jesus-everywhere", { trim: true }],
  [p("gospel-music-promo"), "music-promotion", "campaign", {}],
  [p("movie-album-art"), "movie-and-album-art", "posters", {}],
  [l("project/middle-2.jpg"), "movie-and-album-art", "posters-wide", {}],
  // Make: uniforms, kits, merchandise, print
  [a(2), "dakore-homes", "site-vest", { trim: true }],
  [a(1), "dakore-homes", "green-estate-shirt", { trim: true }],
  [a(3), "uniforms", "lp39-missions", { trim: true }],
  [a(5), "uniforms", "legrande", { trim: true }],
  [a(9), "uniforms", "oss-security", { trim: true }],
  [p("shirts-production"), "uniforms", "range", {}],
  [a(6), "team-kits", "sports-and-games", { trim: true }],
  [a(7), "team-kits", "arts-lagos", { trim: true }],
  [a(8), "team-kits", "keystone-bank", { trim: true }],
  [a(10), "merchandise", "oic-tee", { trim: true }],
  [a(11), "merchandise", "mtn-bags", { trim: true }],
  [a(12), "merchandise", "mtn-foundation-cart", { trim: true }],
  [p("merchandise"), "merchandise", "range", {}],
  [l("project/b3.jpg"), "merchandise", "starter-kit", {}],
  // Worn in the wild (second batch, 2026-12-04)
  [path.join(ATTACHED, "32.jpg"), "dakore-homes", "team-photo", {}],
  [a(33), "team-kits", "keystone-polo-team", { trim: true }],
  [path.join(ATTACHED, "34.jpg"), "team-kits", "sports-and-games-team", {}],
  [path.join(ATTACHED, "35.jpg"), "team-kits", "sports-and-games-yellow", {}],
  // Third batch, saved to Downloads (2026-12-04)
  [path.join(DOWNLOADS, "hc app.png"), "hallelujah-challenge", "app-pair", { trim: true }],
  [path.join(DOWNLOADS, "beazynnn.png"), "shared", "beazyn-merch", {}],
  [a(13), "print", "motherhood-book", {}],
  [a(14), "print", "going-above-magazine", {}],
  [a(15), "print", "wedding-passport", {}],
];

const MAX = 1600;
let total = 0;
for (const [src, project, file, opt] of JOBS) {
  // Sources come in batches (attachments land in a temp folder). Keep earlier outputs when
  // their source is gone; only (re)build what is present.
  if (
    !(await access(src).then(
      () => true,
      () => false,
    ))
  ) {
    console.log(`skip (source missing, keeping existing): ${project}/${file}.webp`);
    continue;
  }
  let img = sharp(src, { limitInputPixels: false });
  if (opt.redact) {
    const base = await img.ensureAlpha().toBuffer();
    const patches = await Promise.all(
      opt.redact.map(async (r) => ({
        input: await sharp(base).extract(r).blur(9).modulate({ brightness: 1.02 }).toBuffer(),
        left: r.left,
        top: r.top,
      })),
    );
    img = sharp(await sharp(base).composite(patches).png().toBuffer());
  }
  if (opt.keepCentred) {
    // Keep only the subject centred on x = keepCentred (a symmetric laptop): each row's right
    // edge, mirrored, gives its left edge, and anything further left (props beside it) is cleared.
    const { data, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const C = opt.keepCentred;
    for (let y = 0; y < info.height; y++) {
      let r = -1;
      for (let x = info.width - 1; x >= 0; x--) if (data[(y * info.width + x) * 4 + 3] > 20) { r = x; break; }
      if (r < C) continue;
      for (let x = 0; x < 2 * C - r - 3; x++) data[(y * info.width + x) * 4 + 3] = 0;
    }
    img = sharp(await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer());
  }
  if (opt.trim) {
    // Trim fully transparent margins only; keep a little air around the subject.
    const t = await img.png().toBuffer();
    const trimmed = await sharp(t)
      .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 8 })
      .toBuffer({ resolveWithObject: true });
    const pad = Math.round(Math.max(trimmed.info.width, trimmed.info.height) * 0.02);
    img = sharp(trimmed.data).extend({
      top: pad,
      bottom: pad,
      left: pad,
      right: pad,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    });
    img = sharp(await img.png().toBuffer());
  }
  const dir = path.join(OUT, project);
  await mkdir(dir, { recursive: true });
  const out = path.join(dir, `${file}.webp`);
  const info = await img
    .resize({ width: MAX, height: MAX, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82, alphaQuality: 90, effort: 6, smartSubsample: true })
    .toFile(out);
  const { size } = await stat(out);
  total += size;
  console.log(`${project}/${file}.webp\t${info.width}x${info.height}\t${Math.round(size / 1024)}KB`);
}
console.log(`total ${Math.round(total / 1024)}KB`);

/** Single phones for the auto-switching app showcase (crops of the two-phone mock-ups). */
for (const [project, file, src, box] of [
  [
    "food-delivery-app",
    "phone",
    path.join(OUT, "food-delivery-app", "app.webp"),
    { left: 8, top: 392, width: 300, height: 624 },
  ],
  // Updated Hallelujah Challenge app (two phones): home screen and sign-in screen.
  [
    "hallelujah-challenge",
    "app",
    path.join(DOWNLOADS, "hc app.png"),
    { left: 80, top: 28, width: 316, height: 666 },
  ],
  [
    "hallelujah-challenge",
    "app-signin",
    path.join(DOWNLOADS, "hc app.png"),
    { left: 397, top: 18, width: 293, height: 678 },
  ],
]) {
  if (
    !(await access(src).then(
      () => true,
      () => false,
    ))
  )
    continue;
  const out = path.join(OUT, project, `${file}.webp`);
  const info = await sharp(src).extract(box).webp({ quality: 88, alphaQuality: 90, effort: 6 }).toFile(out);
  console.log(`${project}/${file}.webp\t${info.width}x${info.height}`);
}

/** Line-ups: several cutouts side by side on one transparent canvas, for wide heroes and cards. */
const LINEUPS = [
  ["team-kits", "lineup", ["sports-and-games", "arts-lagos", "keystone-bank"]],
  ["uniforms", "lineup", ["lp39-missions", "legrande"]],
  ["dakore-homes", "lineup", ["site-vest", "green-estate-shirt"]],
  ["merchandise", "lineup", ["oic-tee", "mtn-bags"]],
];
for (const [project, file, parts] of LINEUPS) {
  const H = 1000;
  const gap = 40;
  const tiles = await Promise.all(
    parts.map(async (part) => {
      const { data, info } = await sharp(path.join(OUT, project, `${part}.webp`))
        .resize({ height: H })
        .png()
        .toBuffer({ resolveWithObject: true });
      return { data, width: info.width };
    }),
  );
  const width = tiles.reduce((s, t) => s + t.width, 0) + gap * (tiles.length - 1);
  let x = 0;
  const composite = tiles.map((t) => {
    const c = { input: t.data, left: x, top: 0 };
    x += t.width + gap;
    return c;
  });
  const out = path.join(OUT, project, `${file}.webp`);
  // sharp applies composite after resize in one pipeline, so flatten the canvas first.
  const canvas = await sharp({
    create: { width, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite(composite)
    .png()
    .toBuffer();
  const info = await sharp(canvas)
    .resize({ width: MAX, height: MAX, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82, alphaQuality: 90, effort: 6 })
    .toFile(out);
  console.log(`${project}/${file}.webp\t${info.width}x${info.height}\t${Math.round(info.size / 1024)}KB`);
}
