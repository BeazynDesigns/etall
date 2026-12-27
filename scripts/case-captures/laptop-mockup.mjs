// Laptop mockup films: a real screen recording of a live site, playing on a drawn laptop
// (no brand marks) on a soft studio backdrop, with a slow camera push. Every screen frame is
// the site as it runs; only the laptop, backdrop and light are added.
//
//   node scripts/case-captures/laptop-mockup.mjs [nb] [mdb]
//
// Writes  ~/Downloads/<Name> - laptop mockup.mp4   (1920×1080, 30fps, H.264, no audio)
//         ~/Downloads/<Name> - laptop mockup.jpg   (poster)
// Needs Google Chrome (H.264 video in pages) and ffmpeg (FFMPEG, or the one bundled with
// ../beazyn-showreel).
import { chromium } from "playwright";
import sharp from "sharp";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../..");
const OUT_DIR = process.env.OUT_DIR ?? path.join(os.homedir(), "Downloads");
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "laptop-"));
const COMPOSITOR = path.resolve(ROOT, "../beazyn-showreel/node_modules/@remotion/compositor-darwin-x64");
const FFMPEG = process.env.FFMPEG ?? path.join(COMPOSITOR, "ffmpeg");
const ffmpeg = (args) =>
  execFileSync(FFMPEG, ["-hide_banner", "-loglevel", "error", "-y", ...args], {
    env: { ...process.env, DYLD_LIBRARY_PATH: COMPOSITOR },
    stdio: "inherit",
  });

// ---------------------------------------------------------------- geometry
// The stage is drawn 10% larger than the output; the camera pushes from all of it to 1920×1080.
const STAGE = { w: 2112, h: 1188 };
const OUT = { w: 1920, h: 1080 };
const VIEW = { width: 1440, height: 900 }; // the browser: a 16:10 laptop display
const SCR = { w: 1380, h: 862 }; // the screen on the stage
const BEZ = { side: 20, top: 22, bottom: 28 };
const LID = { w: SCR.w + BEZ.side * 2, h: SCR.h + BEZ.top + BEZ.bottom };
const BASE = { w: 1720, h: 30 };
LID.x = (STAGE.w - LID.w) / 2;
LID.y = Math.round((STAGE.h - LID.h - BASE.h) / 2) - 8;
SCR.x = LID.x + BEZ.side;
SCR.y = LID.y + BEZ.top;
BASE.x = (STAGE.w - BASE.w) / 2;
BASE.y = LID.y + LID.h;

const SITES = {
  nb: {
    name: "Nathaniel Bassey",
    url: "https://nathanielbassey.com/",
    label: "nathanielbassey.com",
    // warm black, an amber glow behind the screen
    glow: ["#5a3b12", "#24170a", "#0a0806"],
    floor: "#0d0a07",
    ink: "#c9a46a",
    // [selector or y, scroll ms, hold ms after]
    path: [
      [null, 0, 4200],
      [".release", 2600, 2200],
      [".disco", 2200, 2000],
      [".pillars", 2200, 1600],
      [".hcband", 2200, 1800],
      [".watch", 2200, 2000],
      [".room", 2600, 1800],
      [".band", 3200, 2600],
    ],
  },
  mdb: {
    name: "MDB Luxury",
    url: "https://maisondebethany.com/",
    label: "maisondebethany.com",
    // noir into oxblood, a champagne rim
    glow: ["#5c1418", "#260709", "#090506"],
    floor: "#0b0607",
    ink: "#d8bd85",
    warm: ".atelier", // the 3D hamper must be on stage before the take
    path: [
      [null, 0, 2600],
      ["click:.hero__arrow[data-next]", 0, 3400],
      [".build", 1800, 400],
      [".build", 6200, 900, 0.78], // scrub the hamper build to the end
      [".atelier", 2200, 700],
      [".atelier", 8200, 1200, 0.7], // the 3D hamper packs itself
      [".hs", 2400, 300],
      ["+2000", 5600, 1600], // the sideways rail
    ],
  },
};

// ---------------------------------------------------------------- the stage (sharp/SVG)
function stageSvg(site) {
  const cx = STAGE.w / 2;
  const [g0, g1, g2] = site.glow;
  const shY = BASE.y + BASE.h;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${STAGE.w}" height="${STAGE.h}">
  <defs>
    <radialGradient id="glow" cx="${cx}" cy="${SCR.y + SCR.h * 0.42}" r="${STAGE.w * 0.62}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${g0}"/><stop offset=".45" stop-color="${g1}"/><stop offset="1" stop-color="${g2}"/>
    </radialGradient>
    <linearGradient id="floor" x1="0" y1="${shY - 120}" x2="0" y2="${STAGE.h}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${site.floor}" stop-opacity="0"/><stop offset="1" stop-color="${site.floor}" stop-opacity=".85"/>
    </linearGradient>
    <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="60"/></filter>
    <filter id="contact" x="-10%" y="-200%" width="120%" height="500%"><feGaussianBlur stdDeviation="9"/></filter>
    <linearGradient id="rim" x1="0" y1="${LID.y}" x2="0" y2="${LID.y + LID.h}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#5b5d63"/><stop offset=".5" stop-color="#2c2d31"/><stop offset="1" stop-color="#3d3e43"/>
    </linearGradient>
    <linearGradient id="deck" x1="0" y1="${BASE.y}" x2="0" y2="${BASE.y + BASE.h}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#e4e5e9"/><stop offset=".18" stop-color="#bfc1c7"/><stop offset=".55" stop-color="#8e9097"/><stop offset="1" stop-color="#4b4d53"/>
    </linearGradient>
    <linearGradient id="deckSheen" x1="${BASE.x}" y1="0" x2="${BASE.x + BASE.w}" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".12" stop-color="#fff" stop-opacity="0"/>
      <stop offset=".5" stop-color="#fff" stop-opacity=".18"/><stop offset=".88" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/>
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#glow)"/>
  <rect width="100%" height="100%" fill="url(#floor)"/>
  <!-- light spilling from the screen onto the desk -->
  <ellipse cx="${cx}" cy="${shY + 10}" rx="${BASE.w * 0.42}" ry="46" fill="${site.ink}" opacity=".07" filter="url(#soft)"/>
  <!-- the laptop's shadow -->
  <ellipse cx="${cx}" cy="${shY + 26}" rx="${BASE.w * 0.5}" ry="40" fill="#000" opacity=".7" filter="url(#soft)"/>
  <rect x="${BASE.x + 30}" y="${shY - 4}" width="${BASE.w - 60}" height="10" rx="5" fill="#000" opacity=".8" filter="url(#contact)"/>
  <!-- lid -->
  <path d="M${LID.x} ${LID.y + LID.h}V${LID.y + 28}a28 28 0 0 1 28 -28H${LID.x + LID.w - 28}a28 28 0 0 1 28 28V${LID.y + LID.h}z" fill="url(#rim)"/>
  <path d="M${LID.x + 2} ${LID.y + LID.h}V${LID.y + 28}a26 26 0 0 1 26 -26H${LID.x + LID.w - 28}a26 26 0 0 1 26 26V${LID.y + LID.h}z" fill="#08080a"/>
  <circle cx="${cx}" cy="${LID.y + BEZ.top / 2 + 1}" r="3.4" fill="#1b1c22"/>
  <circle cx="${cx - 0.8}" cy="${LID.y + BEZ.top / 2}" r="1.1" fill="#3a4a66" opacity=".8"/>
  <!-- hinge shadow strip -->
  <rect x="${LID.x + 2}" y="${LID.y + LID.h - 6}" width="${LID.w - 4}" height="6" fill="#141417"/>
  <!-- base -->
  <path d="M${BASE.x} ${BASE.y + 4}Q${BASE.x} ${BASE.y} ${BASE.x + 8} ${BASE.y}H${BASE.x + BASE.w - 8}Q${BASE.x + BASE.w} ${BASE.y} ${BASE.x + BASE.w} ${BASE.y + 4}V${BASE.y + 12}Q${BASE.x + BASE.w - 6} ${BASE.y + BASE.h} ${BASE.x + BASE.w - 60} ${BASE.y + BASE.h}H${BASE.x + 60}Q${BASE.x + 6} ${BASE.y + BASE.h} ${BASE.x} ${BASE.y + 12}z" fill="url(#deck)"/>
  <path d="M${BASE.x} ${BASE.y + 4}Q${BASE.x} ${BASE.y} ${BASE.x + 8} ${BASE.y}H${BASE.x + BASE.w - 8}Q${BASE.x + BASE.w} ${BASE.y} ${BASE.x + BASE.w} ${BASE.y + 4}V${BASE.y + 12}Q${BASE.x + BASE.w - 6} ${BASE.y + BASE.h} ${BASE.x + BASE.w - 60} ${BASE.y + BASE.h}H${BASE.x + 60}Q${BASE.x + 6} ${BASE.y + BASE.h} ${BASE.x} ${BASE.y + 12}z" fill="url(#deckSheen)"/>
  <rect x="${BASE.x + 6}" y="${BASE.y}" width="${BASE.w - 12}" height="1.4" fill="#fff" opacity=".75"/>
  <!-- thumb scoop -->
  <path d="M${cx - 130} ${BASE.y}h260v3.5q0 6 -10 6h-240q-10 0 -10 -6z" fill="#6f7178"/>
  <path d="M${cx - 126} ${BASE.y + 7.6}h252" stroke="#fff" stroke-opacity=".35" stroke-width="1"/>
  <!-- site name on the desk -->
  <text x="${cx}" y="${STAGE.h - 74}" text-anchor="middle" font-family="Helvetica Neue, Helvetica, Arial" font-size="17" letter-spacing="6" fill="${site.ink}" opacity=".55">${site.label.toUpperCase()}</text>
</svg>`;
}

const screenMask = () =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${SCR.w}" height="${SCR.h}"><path d="M0 ${SCR.h}V12a12 12 0 0 1 12-12H${SCR.w - 12}a12 12 0 0 1 12 12V${SCR.h}z" fill="#fff"/></svg>`;

// A faint diagonal reflection on the glass, and a hairline of light on the lid's top edge.
const glassSvg = () => `<svg xmlns="http://www.w3.org/2000/svg" width="${STAGE.w}" height="${STAGE.h}">
  <defs>
    <linearGradient id="g" x1="${SCR.x}" y1="${SCR.y}" x2="${SCR.x + SCR.w * 0.7}" y2="${SCR.y + SCR.h}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#fff" stop-opacity=".07"/><stop offset=".38" stop-color="#fff" stop-opacity=".025"/>
      <stop offset=".39" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="v" x1="0" y1="${SCR.y}" x2="0" y2="${SCR.y + SCR.h}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#000" stop-opacity=".0"/><stop offset=".85" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/>
    </linearGradient>
  </defs>
  <rect x="${SCR.x}" y="${SCR.y}" width="${SCR.w}" height="${SCR.h}" fill="url(#g)"/>
  <rect x="${SCR.x}" y="${SCR.y}" width="${SCR.w}" height="${SCR.h}" fill="url(#v)"/>
  <path d="M${LID.x + 28} ${LID.y + 0.8}H${LID.x + LID.w - 28}" stroke="#fff" stroke-opacity=".28" stroke-width="1.2"/>
</svg>`;

async function stageLayers(site) {
  const grain = await sharp({
    create: { width: STAGE.w, height: STAGE.h, channels: 3, background: "#808080", noise: { type: "gaussian", mean: 128, sigma: 14 } },
  })
    .greyscale()
    .png()
    .toBuffer();
  const bottom = await sharp(Buffer.from(stageSvg(site)))
    .composite([{ input: grain, blend: "soft-light" }])
    .removeAlpha()
    .png()
    .toBuffer();
  const glass = await sharp(Buffer.from(glassSvg())).png().toBuffer();
  return { bottom, glass, mask: Buffer.from(screenMask()) };
}

// ---------------------------------------------------------------- recording
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"],
});

/** Eased scroll inside the page (Lenis when the site has it), resolving when it lands. */
async function glideTo(page, target, ms, frac = 0) {
  await page.evaluate(
    ([target, ms, frac]) =>
      new Promise((done) => {
        const yOf = () => {
          if (typeof target === "number") return target;
          const el = document.querySelector(target);
          if (!el) return window.scrollY;
          const top = el.getBoundingClientRect().top + window.scrollY;
          // a little headroom above a section's top; a fraction scrubs through a tall (sticky) one
          return frac ? top + Math.max(0, el.offsetHeight - innerHeight) * frac : top - 36;
        };
        const to = Math.min(yOf(), document.documentElement.scrollHeight - innerHeight);
        const from = window.scrollY;
        if (!ms) {
          window.scrollTo(0, to);
          return done();
        }
        const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
        const t0 = performance.now();
        const html = document.documentElement;
        const prev = html.style.scrollBehavior;
        html.style.scrollBehavior = "auto";
        const step = (now) => {
          const k = Math.min(1, (now - t0) / ms);
          const y = from + (to - from) * ease(k);
          if (window.lenis?.scrollTo) window.lenis.scrollTo(y, { immediate: true });
          else window.scrollTo(0, y);
          if (k < 1) requestAnimationFrame(step);
          else {
            html.style.scrollBehavior = prev;
            done();
          }
        };
        requestAnimationFrame(step);
      }),
    [target, ms, frac],
  );
}

async function capture(key) {
  const site = SITES[key];
  const page = await browser.newPage({ viewport: VIEW, deviceScaleFactor: 2 });
  await page.goto(site.url, { waitUntil: "load" });
  await page.waitForTimeout(2500);
  // Warm-up: walk the page once so lazy images, models and videos are loaded, then go home.
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 700) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(220);
  }
  if (site.warm) {
    await page.evaluate((s) => {
      const el = document.querySelector(s);
      window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + el.offsetHeight * 0.3);
    }, site.warm);
    await page.waitForTimeout(9000);
  }
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(3500);
  await page.mouse.move(VIEW.width * 0.86, VIEW.height * 0.2);

  const cdp = await page.context().newCDPSession(page);
  const frames = [];
  cdp.on("Page.screencastFrame", async ({ data, metadata, sessionId }) => {
    frames.push({ data, t: metadata.timestamp });
    await cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: VIEW.width * 2, maxHeight: VIEW.height * 2 });
  const t0 = Date.now() / 1000;
  for (const [target, ms, hold, frac] of site.path) {
    if (typeof target === "string" && target.startsWith("click:")) await page.click(target.slice(6));
    else if (typeof target === "string" && target.startsWith("+"))
      await glideTo(page, (await page.evaluate(() => window.scrollY)) + Number(target.slice(1)), ms);
    else if (target !== null) await glideTo(page, target, ms, frac ?? 0);
    await page.waitForTimeout(hold);
  }
  const t1 = Date.now() / 1000;
  await cdp.send("Page.stopScreencast");
  await cdp.detach();
  await page.close();
  return { frames, t0, t1 };
}

// ---------------------------------------------------------------- compositing + encode
const easeInOut = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);

async function film(key, rec) {
  const site = SITES[key];
  const layers = await stageLayers(site);
  const dir = path.join(TMP, key);
  fs.mkdirSync(dir, { recursive: true });

  // Resample to a steady 30fps timeline: each output frame takes the latest screen frame.
  const start = rec.frames[0].t;
  const dur = rec.t1 - start;
  const n = Math.floor(dur * 30);
  const pick = [];
  let j = 0;
  for (let i = 0; i < n; i++) {
    const t = start + i / 30;
    while (j + 1 < rec.frames.length && rec.frames[j + 1].t <= t) j++;
    pick.push(j);
  }
  const screenCache = new Map();
  const screenOf = async (idx) => {
    if (!screenCache.has(idx)) {
      screenCache.clear();
      const buf = await sharp(Buffer.from(rec.frames[idx].data, "base64"))
        .resize(SCR.w, SCR.h, { kernel: "lanczos3" })
        .composite([{ input: layers.mask, blend: "dest-in" }])
        .png()
        .toBuffer();
      screenCache.set(idx, buf);
    }
    return screenCache.get(idx);
  };
  const file = (i) => path.join(dir, `${String(i).padStart(5, "0")}.jpg`);
  const FADE_IN = 0.5;
  const FADE_OUT = 0.8;
  for (let i = 0; i < n; i++) {
    const t = i / 30;
    const k = easeInOut(t / dur);
    // camera: from the whole stage to a 1920 window, centred a touch above the middle
    const ww = STAGE.w - (STAGE.w - OUT.w) * k;
    const wh = ww * (OUT.h / OUT.w);
    const left = Math.round((STAGE.w - ww) / 2);
    const top = Math.round((STAGE.h - wh) / 2 - 10 * k);
    const fade = Math.min(1, t / FADE_IN, (dur - t) / FADE_OUT);
    const { data, info } = await sharp(layers.bottom)
      .composite([
        { input: await screenOf(pick[i]), left: SCR.x, top: SCR.y },
        { input: layers.glass },
      ])
      .raw()
      .toBuffer({ resolveWithObject: true });
    let img = sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } })
      .extract({ left, top, width: Math.round(ww), height: Math.round(wh) })
      .resize(OUT.w, OUT.h, { kernel: "lanczos3" });
    if (fade < 1) img = img.linear(Math.max(0, fade), 0);
    await img.removeAlpha().jpeg({ quality: 94, chromaSubsampling: "4:4:4" }).toFile(file(i));
    if (i % 150 === 0) process.stdout.write(`  ${key} ${i}/${n}\n`);
  }
  const base = path.join(OUT_DIR, `${site.name} - laptop mockup`);
  ffmpeg([
    "-framerate", "30", "-i", path.join(dir, "%05d.jpg"),
    "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
    `${base}.mp4`,
  ]);
  fs.copyFileSync(file(Math.floor(n * 0.12)), `${base}.jpg`);
  console.log(`${site.name}: ${rec.frames.length} screen frames, ${n} output frames, ${dur.toFixed(1)}s → ${base}.mp4`);
}

const want = process.argv.slice(2);
for (const key of Object.keys(SITES)) {
  if (want.length && !want.includes(key)) continue;
  const rec = await capture(key);
  await film(key, rec);
}
await browser.close();
fs.rmSync(TMP, { recursive: true, force: true });
