// Case-study captures for MDB Luxury (Maison De Bethany): real screen recordings of the live
// build's interactions, set in a browser window on the studio backdrop. Nothing is retouched:
// every frame is the site as it runs.
//
//   1. In "MDB Luxury": npm run dev            (serves the site at http://localhost:4890)
//   2. Here:            node scripts/case-captures/mdb-luxury.mjs [clip ...]
//
// Writes  public/media/work/mdb-luxury/*.mp4     (H.264, 1920×1080 from 2× captures, muted loops)
//         assets/work/mdb-luxury/*.webp          (posters, page stills, phone screens)
// Needs ffmpeg: set FFMPEG, or it uses the one bundled with ../beazyn-showreel (Remotion).
import { chromium } from "playwright";
import sharp from "sharp";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "../..");
const SITE = process.env.MDB_URL ?? "http://localhost:4890";
const URL_LABEL = "maisondebethany.com";
const VIDEO_OUT = path.join(ROOT, "public/media/work/mdb-luxury");
const IMG_OUT = path.join(ROOT, "assets/work/mdb-luxury");
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "mdb-cap-"));
fs.mkdirSync(VIDEO_OUT, { recursive: true });
fs.mkdirSync(IMG_OUT, { recursive: true });

const COMPOSITOR = path.resolve(ROOT, "../beazyn-showreel/node_modules/@remotion/compositor-darwin-x64");
const FFMPEG = process.env.FFMPEG ?? path.join(COMPOSITOR, "ffmpeg");
const ffmpeg = (args) =>
  execFileSync(FFMPEG, ["-hide_banner", "-loglevel", "error", "-y", ...args], {
    env: { ...process.env, DYLD_LIBRARY_PATH: COMPOSITOR },
    stdio: "inherit",
  });

// ---------------------------------------------------------------- the window on the backdrop
const CANVAS = { w: 1920, h: 1080 };
const VIEW = { width: 1536, height: 864 }; // what the browser renders (a 16:9 laptop screen)
const BAR = 40;
const WIN = { x: (CANVAS.w - VIEW.width) / 2, y: Math.round((CANVAS.h - VIEW.height - BAR) / 2) };
const R = 14;

const chromeSvg = (w, h, x = 0, y = 0) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <path d="M${x} ${y + BAR}V${y + R}a${R} ${R} 0 0 1 ${R}-${R}H${x + VIEW.width - R}a${R} ${R} 0 0 1 ${R} ${R}V${y + BAR}z" fill="#1d1c20"/>
  <rect x="${x}" y="${y + BAR - 1}" width="${VIEW.width}" height="1" fill="#000" opacity=".5"/>
  ${[0, 1, 2].map((i) => `<circle cx="${x + 22 + i * 20}" cy="${y + BAR / 2}" r="6" fill="${["#ff5f57", "#febc2e", "#28c840"][i]}"/>`).join("")}
  <rect x="${x + VIEW.width / 2 - 170}" y="${y + 9}" width="340" height="22" rx="7" fill="#2b2a2f"/>
  <path d="M${x + VIEW.width / 2 - 78} ${y + 22}v-4a3.5 3.5 0 0 1 7 0v4" stroke="#8f8c96" stroke-width="1.4" fill="none"/>
  <rect x="${x + VIEW.width / 2 - 80}" y="${y + 21}" width="11" height="8" rx="1.5" fill="#8f8c96"/>
  <text x="${x + VIEW.width / 2 + 6}" y="${y + 25}" text-anchor="middle" font-family="-apple-system, Helvetica Neue, Helvetica, Arial" font-size="12.5" fill="#c9c6cf">${URL_LABEL}</text>
</svg>`;
const contentMask = (w, h, x, y) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <path d="M${x} ${y}H${x + VIEW.width}V${y + VIEW.height - R}a${R} ${R} 0 0 1 -${R} ${R}H${x + R}a${R} ${R} 0 0 1 -${R} -${R}z" fill="#fff"/>
</svg>`;
const shadowSvg = (w, h, x, y) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <defs><filter id="b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="34"/></filter></defs>
  <rect x="${x + 30}" y="${y + 46}" width="${VIEW.width - 60}" height="${VIEW.height + BAR - 20}" rx="${R}" fill="#000" opacity=".72" filter="url(#b)"/>
</svg>`;

/** Backdrop + shadow + window chrome, with the screen area cut out (sits over the footage). */
async function topLayer() {
  const file = path.join(TMP, "top.png");
  if (fs.existsSync(file)) return file;
  const bg = await sharp(path.join(ROOT, "assets/work/shared/backdrop-dark.webp"))
    .resize(CANVAS.w, CANVAS.h, { fit: "cover" })
    .toBuffer();
  await sharp(bg)
    .composite([
      { input: Buffer.from(shadowSvg(CANVAS.w, CANVAS.h, WIN.x, WIN.y)) },
      { input: Buffer.from(chromeSvg(CANVAS.w, CANVAS.h, WIN.x, WIN.y)) },
      { input: Buffer.from(contentMask(CANVAS.w, CANVAS.h, WIN.x, WIN.y + BAR)), blend: "dest-out" },
    ])
    .png()
    .toFile(file);
  return file;
}

/** The window alone (transparent outside, soft shadow), for stills staged on the shared backdrop. */
async function windowCutout(frame, out) {
  const pad = 90;
  const w = VIEW.width + pad * 2;
  const h = VIEW.height + BAR + pad * 2;
  const screen = await sharp(frame).resize(VIEW.width, VIEW.height).png().toBuffer();
  const win = await sharp({ create: { width: w, height: h, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([
      { input: Buffer.from(shadowSvg(w, h, pad, pad)) },
      { input: Buffer.from(chromeSvg(w, h, pad, pad)) },
      {
        input: await sharp(screen)
          .composite([{ input: Buffer.from(contentMask(VIEW.width, VIEW.height, 0, 0)), blend: "dest-in" }])
          .png()
          .toBuffer(),
        left: pad,
        top: pad + BAR,
      },
    ])
    .png()
    .toBuffer();
  await sharp(win).resize(1600).webp({ quality: 88, alphaQuality: 90 }).toFile(out);
}

// ---------------------------------------------------------------- recording
const browser = await chromium.launch({ args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });

async function desktopPage() {
  const page = await browser.newPage({ viewport: VIEW, deviceScaleFactor: 2 });
  await page.goto(SITE + "/", { waitUntil: "load" });
  await page.waitForTimeout(2600);
  return page;
}

/** Record `act` with the CDP screencast; returns frames with timestamps (s). */
async function record(page, act) {
  const cdp = await page.context().newCDPSession(page);
  const frames = [];
  cdp.on("Page.screencastFrame", async ({ data, metadata, sessionId }) => {
    frames.push({ data, t: metadata.timestamp });
    await cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: VIEW.width * 2, maxHeight: VIEW.height * 2 });
  const t0 = Date.now() / 1000;
  await act(page);
  const t1 = Date.now() / 1000;
  await cdp.send("Page.stopScreencast");
  await cdp.detach();
  return { frames, t0, t1 };
}

/** Frames → H.264 loop (framed in the window, or raw), plus the poster frame. Each frame is set
    in the window with sharp first: the bundled ffmpeg only needs to encode. */
async function encode(name, rec, { framed = true, posterAt = 0.35 } = {}) {
  const { t1 } = rec;
  // The output is 30fps: keep at most one frame per 1/30 s, then composite in parallel.
  const frames = [];
  for (const f of rec.frames) if (!frames.length || f.t - frames.at(-1).t >= 1 / 30 - 0.002) frames.push(f);
  const dir = path.join(TMP, name);
  fs.mkdirSync(dir, { recursive: true });
  const top = framed ? await sharp(await topLayer()).toBuffer() : null;
  const file = (i) => path.join(dir, `${String(i).padStart(5, "0")}.jpg`);
  const one = async (i) => {
    const shot = Buffer.from(frames[i].data, "base64");
    const img = framed
      ? sharp({ create: { width: CANVAS.w, height: CANVAS.h, channels: 3, background: "#000" } })
          .composite([
            { input: await sharp(shot).resize(VIEW.width, VIEW.height).toBuffer(), left: WIN.x, top: WIN.y + BAR },
            { input: top },
          ])
          .raw()
      : sharp(shot);
    let buf = img;
    if (framed) {
      const { data, info } = await img.toBuffer({ resolveWithObject: true });
      buf = sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } });
    }
    await buf.resize(1920, 1080).jpeg({ quality: 93 }).toFile(file(i));
  };
  for (let i = 0; i < frames.length; i += 8)
    await Promise.all(frames.slice(i, i + 8).map((_, j) => one(i + j)));
  const lines = [];
  frames.forEach((f, i) => {
    const next = frames[i + 1]?.t ?? t1;
    lines.push(`file '${file(i)}'`, `duration ${Math.max(0.001, next - f.t).toFixed(4)}`);
  });
  lines.push(`file '${file(frames.length - 1)}'`);
  const list = path.join(dir, "list.txt");
  fs.writeFileSync(list, lines.join("\n"));
  const out = path.join(VIDEO_OUT, `${name}.mp4`);
  ffmpeg([
    "-f", "concat", "-safe", "0", "-i", list, "-r", "30",
    "-c:v", "libx264", "-preset", "slow", "-crf", "21", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an",
    out,
  ]);
  await sharp(file(Math.floor(frames.length * posterAt))).webp({ quality: 86 }).toFile(path.join(IMG_OUT, `${name}.webp`));
  console.log(`${name}: ${frames.length} frames → ${path.relative(ROOT, out)}`);
}

// Gentle, human input.
const glide = async (page, from, to, steps = 40, ms = 16) => {
  for (let i = 1; i <= steps; i++) {
    const k = i / steps;
    const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    await page.mouse.move(from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e);
    await page.waitForTimeout(ms);
  }
};
const wheel = async (page, px, ms) => {
  const steps = Math.max(1, Math.round(ms / 40));
  for (let i = 0; i < steps; i++) {
    await page.mouse.wheel(0, px / steps);
    await page.waitForTimeout(40);
  }
};
const jumpTo = async (page, sel, offset = 0) => {
  await page.evaluate(
    ([s, o]) => {
      const el = document.querySelector(s);
      const y = el.getBoundingClientRect().top + window.scrollY + o;
      window.lenis?.scrollTo?.(y, { immediate: true });
      window.scrollTo(0, y);
    },
    [sel, offset],
  );
  await page.waitForTimeout(1400);
};
const centre = async (page, sel) =>
  page.evaluate((s) => {
    const r = document.querySelector(s).getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  }, sel);

const CLIPS = {
  // The hero: the spotlight follows the cursor, a touch of the magnetic button, then all four
  // slides, each headline left to settle before the next.
  async hero() {
    const page = await desktopPage();
    // The slider pauses its own timer on focus within: only our clicks change slides.
    await page.evaluate(() =>
      document.querySelector("[data-slider]").dispatchEvent(new FocusEvent("focusin", { bubbles: true })),
    );
    await page.mouse.move(VIEW.width * 0.82, VIEW.height * 0.3);
    const rec = await record(page, async (p) => {
      await p.waitForTimeout(900);
      const cta = await centre(p, ".hero .btn--gold");
      const next = await centre(p, ".hero__arrow[data-next]");
      await glide(p, [VIEW.width * 0.82, VIEW.height * 0.3], [VIEW.width * 0.6, VIEW.height * 0.42], 60);
      await glide(p, [VIEW.width * 0.6, VIEW.height * 0.42], [cta[0] + 40, cta[1] + 10], 55);
      await glide(p, [cta[0] + 40, cta[1] + 10], [cta[0] + 6, cta[1] - 2], 26, 26);
      await p.waitForTimeout(500);
      await glide(p, [cta[0] + 6, cta[1] - 2], next, 70);
      for (let k = 0; k < 3; k++) {
        await p.waitForTimeout(k ? 300 : 500);
        await p.mouse.click(next[0], next[1]);
        await p.waitForTimeout(3900);
      }
    });
    await encode("hero", rec, { posterAt: 0.3 });
    await encode("cover", rec, { framed: false, posterAt: 0.3 });
    await page.close();
  },
  // The hamper builds itself as you scroll, counting to 100%.
  async build() {
    const page = await desktopPage();
    await jumpTo(page, ".build", -120);
    await page.mouse.move(VIEW.width * 0.62, VIEW.height * 0.6);
    const rec = await record(page, async (p) => {
      await p.waitForTimeout(600);
      await wheel(p, 2300, 7600);
      await p.waitForTimeout(1200);
    });
    await encode("build", rec, { posterAt: 0.72 });
    await page.close();
  },
  // The 3D atelier: scroll to pack, then choose the finish and ribbon, and turn it by hand.
  async atelier() {
    const page = await desktopPage();
    await jumpTo(page, ".atelier", 0);
    await page.mouse.move(VIEW.width * 0.5, VIEW.height * 0.55);
    // The hamper model streams in: start recording once it is on stage, not before.
    await page.waitForTimeout(6500);
    const rec = await record(page, async (p) => {
      await p.waitForTimeout(500);
      await wheel(p, 3900, 9000);
      await p.waitForTimeout(1200);
      for (const sel of ['[data-finish="rouge"]', '[data-ribbon="ivoire"]']) {
        const at = await centre(p, sel);
        const pos = await p.evaluate(() => [window.__mx ?? 0, window.__my ?? 0]);
        await glide(p, pos[0] ? pos : [VIEW.width * 0.5, VIEW.height * 0.55], at, 40);
        await p.evaluate(([x, y]) => ((window.__mx = x), (window.__my = y)), at);
        await p.mouse.click(at[0], at[1]);
        await p.waitForTimeout(900);
      }
      const stage = await centre(p, ".atelier__stage");
      const from = await p.evaluate(() => [window.__mx, window.__my]);
      await glide(p, from, stage, 40);
      await p.mouse.down();
      await glide(p, stage, [stage[0] + 340, stage[1] + 10], 70, 20);
      await p.mouse.up();
      await p.waitForTimeout(1600);
    });
    await encode("atelier", rec, { posterAt: 0.58 });
    await page.close();
  },
  // "Six ways to indulge": the pinned rail runs sideways.
  async rail() {
    const page = await desktopPage();
    await jumpTo(page, ".hs", -80);
    await page.mouse.move(VIEW.width * 0.55, VIEW.height * 0.62);
    const rec = await record(page, async (p) => {
      await p.waitForTimeout(500);
      await wheel(p, 1500, 6500);
      await glide(p, [VIEW.width * 0.55, VIEW.height * 0.62], [VIEW.width * 0.35, VIEW.height * 0.6], 40);
      await p.waitForTimeout(1000);
    });
    await encode("rail", rec, { posterAt: 0.5 });
    await page.close();
  },
  // Bethany, the concierge.
  async concierge() {
    const page = await desktopPage();
    await jumpTo(page, ".hero", 0);
    await page.mouse.move(VIEW.width * 0.6, VIEW.height * 0.5);
    const rec = await record(page, async (p) => {
      await p.waitForTimeout(500);
      const fab = await centre(p, ".assist__fab--ai");
      await glide(p, [VIEW.width * 0.6, VIEW.height * 0.5], fab, 50);
      await p.waitForTimeout(250);
      await p.mouse.click(fab[0], fab[1]);
      await p.waitForTimeout(1300);
      await p.locator(".ai textarea").pressSequentially("Can you curate a corporate hamper for 40 clients?", { delay: 45 });
      await p.waitForTimeout(400);
      await p.keyboard.press("Enter");
      await p.waitForTimeout(5200);
    });
    await encode("concierge", rec, { posterAt: 0.37 });
    await page.close();
  },
  // Page stills, set in the window.
  async pages() {
    const page = await browser.newPage({ viewport: VIEW, deviceScaleFactor: 2 });
    for (const [slug, out] of [
      ["/hampers/", "page-hampers"],
      ["/corporate-gifting/", "page-corporate"],
    ]) {
      await page.goto(SITE + slug, { waitUntil: "load" });
      await page.waitForTimeout(2600);
      const file = path.join(TMP, `${out}.png`);
      await page.screenshot({ path: file });
      await windowCutout(file, path.join(IMG_OUT, `${out}.webp`));
      console.log(`${out}: still`);
    }
    await page.close();
  },
  // Phone screens (iPhone-sized, 3×).
  async mobile() {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await page.goto(SITE + "/", { waitUntil: "load" });
    await page.waitForTimeout(6000);
    const shoot = async (name) => {
      const file = path.join(TMP, `${name}.png`);
      await page.screenshot({ path: file });
      await sharp(file).resize(780, 1688).webp({ quality: 86 }).toFile(path.join(IMG_OUT, `${name}.webp`));
      console.log(`${name}: phone`);
    };
    await shoot("mobile-hero");
    await page.evaluate(() => {
      const el = document.querySelector(".build");
      window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + el.offsetHeight * 0.55);
    });
    await page.waitForTimeout(2200);
    await shoot("mobile-build");
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(800);
    await page.locator(".assist__fab--ai").tap();
    await page.waitForTimeout(1300);
    await page.locator(".ai textarea").fill("What goes into a signature hamper?");
    await page.keyboard.press("Enter");
    await page.waitForTimeout(4500);
    await shoot("mobile-concierge");
    await ctx.close();
  },
};

const want = process.argv.slice(2);
for (const [name, run] of Object.entries(CLIPS)) {
  if (want.length && !want.includes(name)) continue;
  await run();
}
await browser.close();
fs.rmSync(TMP, { recursive: true, force: true });
