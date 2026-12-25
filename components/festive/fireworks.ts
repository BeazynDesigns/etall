/**
 * A small 2D fireworks engine for the New Year layer: rockets with sparking tails that burst as
 * peonies, rings, gold willows and crackling crossettes, plus a slow fall of gold glitter.
 * One canvas, additive light over dark backgrounds and solid brand colour over light ones,
 * DPR capped at 2, particle counts scaled to the screen, paused while the tab is hidden.
 */

type RGB = [number, number, number];
type Kind = "peony" | "ring" | "willow" | "crackle" | "palm";

type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  c: RGB;
  size: number;
  drag: number;
  grav: number;
  trail: number;
  flicker: boolean;
  crackle: boolean;
};

type Rocket = { x: number; y: number; vx: number; vy: number; kind: Kind; pal: RGB[]; scale: number; tail: number };
type Flash = { x: number; y: number; r: number; life: number; c: RGB };
type Glint = { x: number; y: number; vy: number; ph: number; r: number };

const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

/** Brand pairs: each burst mixes a main colour and a highlight. */
const PALETTES: RGB[][] = [
  ["#FCAA1D", "#FFE3A3"],
  ["#F0559A", "#FFC2DC"],
  ["#D51F76", "#FCAA1D"],
  ["#FB882A", "#FFD08A"],
  ["#A7028A", "#F0559A"],
  ["#FFF4DC", "#FCAA1D"],
].map((p) => p.map(hex));
const GOLD: RGB[] = [hex("#FCAA1D"), hex("#FFD27A")];

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];

export class Fireworks {
  private ctx: CanvasRenderingContext2D;
  private W = 0;
  private H = 0;
  private dpr = 1;
  private k = 1; // screen scale for counts and speeds
  private sparks: Spark[] = [];
  private rockets: Rocket[] = [];
  private flashes: Flash[] = [];
  private glints: Glint[] = [];
  private queue: { at: number; fn: () => void }[] = [];
  private clock = 0;
  private raf = 0;
  private last = 0;
  private nextAmbient = 0;
  /** Over a dark backdrop (additive light) or a light one (solid colour). */
  dark = true;
  ambient = false;
  glitter = false;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d")!;
    this.resize();
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.W = window.innerWidth;
    this.H = window.innerHeight;
    this.canvas.width = Math.round(this.W * this.dpr);
    this.canvas.height = Math.round(this.H * this.dpr);
    this.k = Math.min(1, Math.max(0.45, (this.W * this.H) / (1440 * 900)));
    const want = Math.round(46 * this.k);
    this.glints = Array.from({ length: want }, () => this.glint(Math.random() * this.H));
  }

  private glint(y: number): Glint {
    return { x: Math.random() * this.W, y, vy: rand(8, 22), ph: Math.random() * 6.28, r: rand(0.6, 1.7) };
  }

  /** Launch one rocket from the bottom edge, bursting near (xFrac, apexFrac) of the screen. */
  launch(xFrac: number, apexFrac: number, kind: Kind = pick(["peony", "peony", "ring", "willow", "crackle", "palm"]), scale = 1) {
    const g = 300 * (this.H / 900);
    const x0 = this.W * xFrac + rand(-40, 40);
    const apex = this.H * apexFrac;
    const h = this.H + 10 - apex;
    const t = Math.sqrt((2 * h) / g);
    this.rockets.push({
      x: x0,
      y: this.H + 10,
      vx: (this.W * xFrac - x0) / t,
      vy: -Math.sqrt(2 * g * h),
      kind,
      pal: kind === "willow" ? GOLD : pick(PALETTES),
      scale,
      tail: 0,
    });
  }

  /** Run fn after `ms` on the engine's clock (it stops with the tab). */
  after(ms: number, fn: () => void) {
    this.queue.push({ at: this.clock + ms / 1000, fn });
  }

  /** The midnight show: about six seconds building to a gold finale. */
  show() {
    const s = (ms: number, x: number, y: number, kind?: Kind, scale = 1.15) => this.after(ms, () => this.launch(x, y, kind, scale));
    s(250, 0.5, 0.3, "peony", 1.3);
    s(700, 0.24, 0.34, "ring");
    s(950, 0.76, 0.32, "ring");
    s(1500, 0.36, 0.22, "crackle");
    s(1700, 0.64, 0.24, "palm");
    s(2300, 0.14, 0.3, "peony");
    s(2450, 0.86, 0.28, "peony");
    s(2600, 0.5, 0.18, "willow", 1.3);
    for (let i = 0; i < 7; i++) s(3300 + i * 170, 0.12 + (i % 7) * 0.127, rand(0.18, 0.36));
    s(4700, 0.3, 0.2, "willow", 1.35);
    s(4750, 0.7, 0.2, "willow", 1.35);
    s(4900, 0.5, 0.14, "willow", 1.5);
    s(5300, 0.5, 0.26, "crackle", 1.4);
  }

  /** A few rockets at once, for the toggle. */
  salvo() {
    [0.3, 0.55, 0.78].forEach((x, i) => this.after(i * 260, () => this.launch(x, rand(0.2, 0.34))));
  }

  private burst(r: Rocket) {
    const { x, y, kind, pal } = r;
    const k = this.k * r.scale;
    const speed = 360 * Math.sqrt(this.k) * r.scale;
    const add = (vx: number, vy: number, c: RGB, o: Partial<Spark> = {}) =>
      this.sparks.push({
        x,
        y,
        vx,
        vy,
        life: 0,
        max: rand(1.1, 1.7),
        c,
        size: rand(1.2, 2.2),
        drag: 0.965,
        grav: 90,
        trail: 0.05,
        flicker: Math.random() < 0.3,
        crackle: false,
        ...o,
      });
    if (kind === "ring") {
      const n = Math.round(64 * k);
      const tilt = rand(0.45, 1);
      const rot = rand(0, Math.PI);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const cx = Math.cos(a) * speed;
        const cy = Math.sin(a) * speed * tilt;
        add(cx * Math.cos(rot) - cy * Math.sin(rot), cx * Math.sin(rot) + cy * Math.cos(rot), pal[0]);
      }
      for (let i = 0; i < n / 2; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = speed * rand(0.2, 0.45);
        add(Math.cos(a) * v, Math.sin(a) * v, pal[1], { size: 1.3 });
      }
    } else if (kind === "willow") {
      const n = Math.round(110 * k);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = speed * 0.8 * Math.sqrt(Math.random());
        add(Math.cos(a) * v, Math.sin(a) * v, pick(GOLD), { max: rand(2.4, 3.3), drag: 0.952, grav: 70, trail: 0.16, size: rand(1.1, 1.8), flicker: true });
      }
    } else if (kind === "palm") {
      const arms = 9;
      for (let i = 0; i < arms; i++) {
        const a = (i / arms) * Math.PI * 2 + rand(-0.1, 0.1);
        for (let j = 0; j < Math.round(9 * k + 3); j++) {
          const v = speed * rand(0.55, 1.05);
          add(Math.cos(a) * v + rand(-8, 8), Math.sin(a) * v + rand(-8, 8), j % 3 ? pal[0] : pal[1], { trail: 0.11, max: rand(1.4, 2) });
        }
      }
    } else {
      const n = Math.round((kind === "crackle" ? 70 : 120) * k);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = speed * (0.4 + 0.6 * Math.sqrt(Math.random()));
        add(Math.cos(a) * v, Math.sin(a) * v, Math.random() < 0.72 ? pal[0] : pal[1], { crackle: kind === "crackle" });
      }
    }
    this.flashes.push({ x, y, r: 90 * Math.sqrt(k) + 30, life: 0, c: pal[1] });
  }

  start() {
    if (this.raf) return;
    this.last = performance.now();
    const tick = (t: number) => {
      this.raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (t - this.last) / 1000);
      this.last = t;
      this.step(dt);
      this.draw();
    };
    this.raf = requestAnimationFrame(tick);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private step(dt: number) {
    this.clock += dt;
    for (let i = this.queue.length - 1; i >= 0; i--) {
      if (this.queue[i].at <= this.clock) {
        const { fn } = this.queue[i];
        this.queue.splice(i, 1);
        fn();
      }
    }
    if (this.ambient) {
      if (!this.nextAmbient) this.nextAmbient = this.clock + rand(2, 4);
      if (this.clock >= this.nextAmbient) {
        this.launch(rand(0.12, 0.88), rand(0.14, 0.32), undefined, 0.75);
        if (Math.random() < 0.3) this.after(380, () => this.launch(rand(0.15, 0.85), rand(0.16, 0.3), undefined, 0.6));
        this.nextAmbient = this.clock + rand(7, 13);
      }
    } else this.nextAmbient = 0;

    const g = 300 * (this.H / 900);
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.vy += g * dt;
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.tail += dt;
      // sparking tail
      if (Math.random() < 0.9)
        this.sparks.push({ x: r.x, y: r.y, vx: rand(-14, 14), vy: rand(10, 40), life: 0, max: rand(0.25, 0.5), c: GOLD[1], size: 1, drag: 0.9, grav: 40, trail: 0, flicker: true, crackle: false });
      if (r.vy >= -20) {
        this.rockets.splice(i, 1);
        this.burst(r);
      }
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const p = this.sparks[i];
      p.life += dt;
      if (p.life >= p.max) {
        if (p.crackle) {
          for (let j = 0; j < 3; j++)
            this.sparks.push({ x: p.x, y: p.y, vx: rand(-60, 60), vy: rand(-60, 60), life: 0, max: rand(0.12, 0.3), c: [255, 246, 220], size: 1.1, drag: 0.9, grav: 0, trail: 0, flicker: true, crackle: false });
        }
        this.sparks[i] = this.sparks[this.sparks.length - 1];
        this.sparks.pop();
        continue;
      }
      const d = Math.pow(p.drag, dt * 60);
      p.vx *= d;
      p.vy = p.vy * d + p.grav * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    for (let i = this.flashes.length - 1; i >= 0; i--) {
      this.flashes[i].life += dt;
      if (this.flashes[i].life > 0.35) this.flashes.splice(i, 1);
    }

    if (this.glitter) {
      for (const s of this.glints) {
        s.y += s.vy * dt;
        s.ph += dt * 2.4;
        s.x += Math.sin(s.ph * 0.4) * 6 * dt;
        if (s.y > this.H + 4) Object.assign(s, this.glint(-4));
      }
    }
  }

  private draw() {
    const { ctx, W, H, dark } = this;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = dark ? "lighter" : "source-over";
    ctx.lineCap = "round";

    for (const f of this.flashes) {
      const a = (1 - f.life / 0.35) * (dark ? 0.55 : 0.18);
      const gr = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
      gr.addColorStop(0, `rgba(${f.c[0]},${f.c[1]},${f.c[2]},${a})`);
      gr.addColorStop(1, `rgba(${f.c[0]},${f.c[1]},${f.c[2]},0)`);
      ctx.fillStyle = gr;
      ctx.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
    }

    for (const p of this.sparks) {
      const u = p.life / p.max;
      let a = u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3;
      if (p.flicker && u > 0.4) a *= Math.random() < 0.5 ? 0.25 : 1;
      if (!dark) a *= 0.9;
      const tl = 0.035 + p.trail;
      ctx.strokeStyle = `rgba(${p.c[0]},${p.c[1]},${p.c[2]},${a})`;
      ctx.lineWidth = p.size * (dark ? 1 : 1.15);
      ctx.beginPath();
      ctx.moveTo(p.x - p.vx * tl, p.y - p.vy * tl);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }

    for (const r of this.rockets) {
      ctx.strokeStyle = dark ? "rgba(255,230,180,.9)" : "rgba(214,120,20,.9)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(r.x - r.vx * 0.04, r.y - r.vy * 0.04);
      ctx.lineTo(r.x, r.y);
      ctx.stroke();
    }

    if (this.glitter) {
      for (const s of this.glints) {
        const tw = 0.35 + 0.65 * Math.max(0, Math.sin(s.ph));
        ctx.fillStyle = dark ? `rgba(255,214,140,${0.75 * tw})` : `rgba(201,126,10,${0.55 * tw})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * (0.7 + 0.5 * tw), 0, Math.PI * 2);
        ctx.fill();
        if (tw > 0.92 && s.r > 1.2) {
          // a four-point glint on the brightest ones
          ctx.fillRect(s.x - s.r * 3, s.y - 0.4, s.r * 6, 0.8);
          ctx.fillRect(s.x - 0.4, s.y - s.r * 3, 0.8, s.r * 6);
        }
      }
    }
    ctx.globalCompositeOperation = "source-over";
  }
}
