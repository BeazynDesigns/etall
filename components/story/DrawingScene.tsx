"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { MARK, MARK_GRADIENT } from "@/lib/brand/logo-paths";
import { CHAPTER_COUNT, timeline } from "./timeline";

/**
 * "Business, by design": a sculpted hand draws on a dark drafting table under a warm lamp.
 * Scroll scrubs the story. The hand draws a "+", then one sketch per pillar (Design, Brand,
 * Structure, Exposure, Technology), and each sketch rises off the paper into a 3D object; at the
 * end the hand ties all five back to the "+" and the camera pulls back over the whole sheet.
 *
 * Paper = the XZ plane (y up, +z toward the viewer). Sketches are authored as 2D strokes.
 */

type P2 = [number, number];
type Stroke = { pts: P2[]; accent?: boolean };
type Drawing = {
  center: P2;
  strokes: Stroke[];
  /** Builds the 3D object; returns its per-frame update (r = rise 0..1, time in s). */
  build?: (g: THREE.Group, kit: Kit) => (r: number, time: number) => void;
};
type Kit = { glass: THREE.Material; clay: THREE.Material; ink: THREE.Color; signal: THREE.Color[] };

const INK = 0x0b0b0c;
const GRAD = MARK_GRADIENT.map(([o, c]) => [o, new THREE.Color(c)] as const);
const gradientAt = (t: number, out = new THREE.Color()) => {
  for (let i = 1; i < GRAD.length; i++) {
    if (t <= GRAD[i][0]) {
      const [o0, c0] = GRAD[i - 1];
      const [o1, c1] = GRAD[i];
      return out.lerpColors(c0, c1, (t - o0) / (o1 - o0));
    }
  }
  return out.copy(GRAD[GRAD.length - 1][1]);
};

// ------------------------------------------------------------------ stroke helpers
const arc = (cx: number, cz: number, r: number, a0: number, a1: number, n = 48): P2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [cx + r * Math.cos(a), cz + r * Math.sin(a)];
  });
const rect = (x0: number, z0: number, x1: number, z1: number): P2[] => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
  [x0, z0],
];
const roundRect = (x0: number, z0: number, x1: number, z1: number, r: number): P2[] => [
  ...arc(x0 + r, z0 + r, r, Math.PI, Math.PI * 1.5, 8),
  ...arc(x1 - r, z0 + r, r, Math.PI * 1.5, Math.PI * 2, 8),
  ...arc(x1 - r, z1 - r, r, 0, Math.PI / 2, 8),
  ...arc(x0 + r, z1 - r, r, Math.PI / 2, Math.PI, 8),
  [x0, z0 + r],
];
/** Even spacing, so drawing speed is constant along a stroke. */
function resample(pts: P2[], step = 0.035): P2[] {
  const out: P2[] = [pts[0]];
  let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1];
    const [bx, bz] = pts[i];
    const len = Math.hypot(bx - ax, bz - az);
    let d = step - carry;
    while (d <= len) {
      out.push([ax + ((bx - ax) * d) / len, az + ((bz - az) * d) / len]);
      d += step;
    }
    carry = len - (d - step);
  }
  const last = pts[pts.length - 1];
  const tail = out[out.length - 1];
  if (Math.hypot(last[0] - tail[0], last[1] - tail[1]) > 1e-4) out.push(last);
  return out;
}
const lenOf = (pts: P2[]) => pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
const clamp01 = (t: number) => Math.min(Math.max(t, 0), 1);
const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x ** 3 : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);

// ------------------------------------------------------------------ the Beazyn "b"
const MARK_BOX = { x: 924.5, y: 987, h: 712 };
function markShapes() {
  const svg = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${MARK}"/></svg>`);
  return svg.paths.flatMap((p) => SVGLoader.createShapes(p));
}
function markGeometry(shapes: THREE.Shape[]) {
  const geos = shapes.map((shape) => {
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: 60,
      bevelEnabled: true,
      bevelThickness: 12,
      bevelSize: 6,
      bevelSegments: 4,
      curveSegments: 18,
    });
    g.translate(-MARK_BOX.x, -MARK_BOX.y, -30);
    const pos = g.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      gradientAt(clamp01((pos.getY(i) + MARK_BOX.y - 631) / MARK_BOX.h), c);
      colors.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return g;
  });
  return geos;
}

// ------------------------------------------------------------------ the sheet: five sketches round a "+"
function drawings(shapes: THREE.Shape[]): { intro: Drawing; chapters: Drawing[]; outro: Drawing } {
  const R = 7.6;
  const centers: P2[] = Array.from({ length: CHAPTER_COUNT }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / CHAPTER_COUNT;
    return [Math.cos(a) * R, Math.sin(a) * R];
  });

  // 01 Design: the golden rectangle, its squares, spiral and construction circle.
  const W = 4.2;
  const H = W / 1.618;
  const x0 = -W / 2;
  const z0 = -H / 2;
  const a1 = x0 + H;
  const b1 = z0 + (W - H);
  const a2 = W / 2 - (H - (W - H));
  const b2 = H / 2 - (a2 - a1);
  const design: Drawing = {
    center: centers[0],
    strokes: [
      { pts: rect(x0, z0, W / 2, H / 2) },
      { pts: [[a1, z0], [a1, H / 2]] },
      { pts: [[a1, b1], [W / 2, b1]] },
      { pts: [[a2, b1], [a2, H / 2]] },
      { pts: [[a1, b2], [a2, b2]] },
      { pts: arc(x0 + H / 2, 0, H / 2, -Math.PI, Math.PI, 72) },
      {
        accent: true,
        pts: [
          ...arc(a1, H / 2, H, Math.PI, Math.PI * 1.5, 40),
          ...arc(a1, b1, W - H, Math.PI * 1.5, Math.PI * 2, 30),
          ...arc(a2, b1, W / 2 - a2, 0, Math.PI / 2, 20),
          ...arc(a2, b2, a2 - a1, Math.PI / 2, Math.PI, 14),
        ],
      },
    ],
    build: (g) => {
      const squares: [number, number, number, number][] = [
        [x0, z0, a1, H / 2],
        [a1, z0, W / 2, b1],
        [a2, b1, W / 2, H / 2],
        [a1, b2, a2, H / 2],
      ];
      const panels = squares.map(([sx0, sz0, sx1, sz1], i) => {
        const tint = gradientAt(i / (squares.length - 1));
        const mat = new THREE.MeshPhysicalMaterial({
          color: tint.clone().multiplyScalar(0.4),
          emissive: tint,
          emissiveIntensity: 0,
          roughness: 0.06,
          metalness: 0,
          clearcoat: 1,
          transparent: true,
          opacity: 0.3,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const m = new THREE.Mesh(new RoundedBoxGeometry(sx1 - sx0 - 0.06, 0.05, sz1 - sz0 - 0.06, 2, 0.02), mat);
        m.position.set((sx0 + sx1) / 2, 0, (sz0 + sz1) / 2);
        m.add(
          new THREE.LineSegments(
            new THREE.EdgesGeometry(m.geometry, 30),
            new THREE.LineBasicMaterial({ color: tint, transparent: true, opacity: 0.85 }),
          ),
        );
        m.userData.h = 0.45 + i * 0.5;
        m.castShadow = true;
        g.add(m);
        return m;
      });
      return (r, time) => {
        panels.forEach((m, i) => {
          const k = easeOut(r * 1.4 - i * 0.12);
          m.position.y = 0.03 + k * (m.userData.h + Math.sin(time * 0.8 + i) * 0.05);
          m.visible = k > 0.001;
          m.rotation.y = k * Math.sin(time * 0.3 + i) * 0.04;
        });
      };
    },
  };

  // 02 Brand: the outline of the "b", which lifts into the glass mark.
  const s = 3.4 / MARK_BOX.h;
  const brand: Drawing = {
    center: centers[1],
    strokes: shapes.flatMap((shape) =>
      [shape.getPoints(10), ...shape.holes.map((h) => h.getPoints(10))].map((pts) => ({
        pts: pts.map((p) => [(p.x - MARK_BOX.x) * s, (p.y - MARK_BOX.y) * s] as P2),
      })),
    ),
    build: (g, kit) => {
      const mark = new THREE.Group();
      markGeometry(shapes).forEach((geo) => {
        const m = new THREE.Mesh(geo, kit.glass);
        m.castShadow = true;
        mark.add(m);
      });
      mark.scale.set(s, -s, s); // SVG y runs down
      const pivot = new THREE.Group();
      pivot.add(mark);
      g.add(pivot);
      return (r, time) => {
        const k = easeInOut(r);
        pivot.visible = r > 0.001;
        pivot.position.y = 0.12 + k * (1.9 + Math.sin(time * 0.9) * 0.08);
        pivot.rotation.x = -Math.PI / 2 + k * (Math.PI / 2 - 0.22);
        pivot.rotation.y = k * Math.sin(time * 0.45) * 0.35;
      };
    },
  };

  // 03 Structure: a site plan with a dimension line, extruded into a city of blocks.
  const blocks: [number, number, number, number, number][] = [
    [-2.0, -1.6, -0.6, -0.4, 1.1],
    [-0.4, -1.6, 0.6, -0.6, 2.2],
    [0.8, -1.6, 2.0, -0.2, 1.5],
    [-2.0, -0.2, -1.0, 1.6, 0.7],
    [-0.8, -0.4, 0.6, 0.6, 3.0],
    [0.8, 0.0, 2.0, 1.6, 1.9],
    [-0.8, 0.8, 0.6, 1.6, 0.9],
  ];
  const structure: Drawing = {
    center: centers[2],
    strokes: [
      { pts: [[-2.0, -2.05], [2.0, -2.05]] },
      { pts: [[-2.0, -2.2], [-2.0, -1.9]] },
      { pts: [[2.0, -2.2], [2.0, -1.9]] },
      ...blocks.map(([bx0, bz0, bx1, bz1], i) => ({ pts: rect(bx0, bz0, bx1, bz1), accent: i === 4 })),
    ],
    build: (g, kit) => {
      const edgesMat = new THREE.LineBasicMaterial({ color: 0xe9e1d6, transparent: true, opacity: 0.55 });
      const towers = blocks.map(([bx0, bz0, bx1, bz1, h], i) => {
        const geo = new THREE.BoxGeometry(bx1 - bx0 - 0.08, h, bz1 - bz0 - 0.08);
        geo.translate(0, h / 2, 0);
        const m = new THREE.Mesh(geo, i === 4 ? kit.glass : kit.clay);
        if (i === 4) {
          const pos = geo.attributes.position;
          const colors = new Float32Array(pos.count * 3);
          const c = new THREE.Color();
          for (let v = 0; v < pos.count; v++) {
            gradientAt(1 - pos.getY(v) / h, c);
            colors.set([c.r, c.g, c.b], v * 3);
          }
          geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
        }
        m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgesMat));
        m.position.set((bx0 + bx1) / 2, 0, (bz0 + bz1) / 2);
        m.castShadow = true;
        m.receiveShadow = true;
        g.add(m);
        return m;
      });
      return (r) => {
        towers.forEach((m, i) => {
          const k = easeOut(r * 1.6 - i * 0.09);
          m.scale.y = Math.max(0.001, k);
          m.visible = k > 0.001;
        });
      };
    },
  };

  // 04 Exposure: a source, broadcast arcs and rays; the arcs pulse out as rings of light.
  const sx = -1.3;
  const exposure: Drawing = {
    center: centers[3],
    strokes: [
      { pts: arc(sx, 0, 0.32, 0, Math.PI * 2, 40), accent: true },
      ...[0.95, 1.6, 2.25].map((rr) => ({ pts: arc(sx, 0, rr, -0.85, 0.85, 36) })),
      ...[-0.6, -0.3, 0, 0.3, 0.6].map((a) => ({
        pts: [
          [sx + Math.cos(a) * 2.75, Math.sin(a) * 2.75],
          [sx + Math.cos(a) * 3.3, Math.sin(a) * 3.3],
        ] as P2[],
      })),
    ],
    build: (g) => {
      const core = new THREE.Mesh(
        new THREE.SphereGeometry(0.3, 48, 24),
        new THREE.MeshStandardMaterial({ color: 0xfcaa1d, emissive: 0xfc8a2a, emissiveIntensity: 2.6 }),
      );
      core.position.set(sx, 0, 0);
      g.add(core);
      const RINGS = 5;
      const ringMats = Array.from(
        { length: RINGS },
        (_, i) =>
          new THREE.MeshBasicMaterial({
            color: gradientAt(i / (RINGS - 1)).multiplyScalar(2.2),
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
          }),
      );
      const rings = ringMats.map((mat) => {
        const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.018, 8, 96, 1.7), mat);
        m.rotation.set(Math.PI / 2, 0, -0.85);
        m.position.set(sx, 0, 0);
        g.add(m);
        return m;
      });
      return (r, time) => {
        const k = easeOut(r);
        core.visible = r > 0.001;
        core.position.y = 0.3 + k * 0.9;
        core.scale.setScalar(0.4 + 0.6 * k + Math.sin(time * 3) * 0.04 * k);
        rings.forEach((m, i) => {
          const u = (time * 0.28 + i / RINGS) % 1;
          m.visible = r > 0.05;
          m.scale.setScalar(0.5 + u * 3.2);
          m.position.y = 0.3 + k * 0.9;
          (m.material as THREE.MeshBasicMaterial).opacity = k * Math.sin(Math.PI * u) * 0.9;
        });
      };
    },
  };

  // 05 Technology: a phone, its UI and circuit traces; the phone stands up and data runs out.
  const traces: P2[][] = [
    [[-0.15, -0.7], [0.6, -0.7], [0.6, -1.35], [1.7, -1.35]],
    [[-0.15, 0.1], [2.1, 0.1]],
    [[-0.15, 0.8], [0.9, 0.8], [0.9, 1.35], [1.6, 1.35]],
  ];
  const technology: Drawing = {
    center: centers[4],
    strokes: [
      { pts: roundRect(-2.0, -1.5, -0.15, 1.5, 0.28) },
      { pts: rect(-1.8, -1.15, -0.35, 1.1) },
      { pts: rect(-1.6, -0.95, -0.55, -0.45), accent: true },
      { pts: [[-1.6, -0.15], [-0.55, -0.15]] },
      { pts: [[-1.6, 0.15], [-0.9, 0.15]] },
      { pts: arc(-1.075, 0.7, 0.22, 0, Math.PI * 2, 30) },
      ...traces.map((pts) => ({ pts })),
      ...traces.map((t) => ({ pts: arc(t[t.length - 1][0] + 0.14, t[t.length - 1][1], 0.14, Math.PI, Math.PI * 3, 24), accent: true })),
    ],
    build: (g, kit) => {
      const screen = document.createElement("canvas");
      screen.width = 256;
      screen.height = 512;
      const cx = screen.getContext("2d")!;
      const grad = cx.createLinearGradient(0, 0, 0, 512);
      GRAD.forEach(([o, c]) => grad.addColorStop(o, `#${c.getHexString()}`));
      cx.fillStyle = "#121014";
      cx.fillRect(0, 0, 256, 512);
      cx.fillStyle = grad;
      cx.globalAlpha = 0.95;
      cx.beginPath();
      cx.roundRect(22, 40, 212, 120, 18);
      cx.fill();
      cx.globalAlpha = 0.35;
      cx.fillStyle = "#ffffff";
      [196, 236, 276].forEach((y, i) => {
        cx.beginPath();
        cx.roundRect(22, y, i === 2 ? 120 : 212, 22, 11);
        cx.fill();
      });
      cx.globalAlpha = 0.9;
      cx.fillStyle = grad;
      cx.beginPath();
      cx.arc(128, 410, 46, 0, Math.PI * 2);
      cx.fill();
      const tex = new THREE.CanvasTexture(screen);
      tex.colorSpace = THREE.SRGBColorSpace;
      const phone = new THREE.Group();
      const body = new THREE.Mesh(new RoundedBoxGeometry(1.85, 3.0, 0.16, 6, 0.12), kit.clay);
      body.castShadow = true;
      phone.add(body);
      const glassFace = new THREE.Mesh(
        new THREE.PlaneGeometry(1.6, 2.6),
        new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 1.25 }),
      );
      glassFace.position.z = 0.085;
      phone.add(glassFace);
      const pivot = new THREE.Group();
      pivot.position.set(-1.075, 0, 0);
      pivot.add(phone);
      g.add(pivot);

      // Pulses running along the traces.
      const pulseMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfcaa1d).multiplyScalar(3) });
      const paths = traces.map((t) => resample(t, 0.02));
      const pulses = paths.map(() => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 8), pulseMat);
        g.add(m);
        return m;
      });
      return (r, time) => {
        const k = easeInOut(r);
        pivot.visible = r > 0.001;
        pivot.position.y = 0.1 + k * (1.75 + Math.sin(time * 0.8) * 0.06);
        pivot.rotation.x = -Math.PI / 2 + k * (Math.PI / 2 - 0.25);
        pivot.rotation.y = k * (0.35 + Math.sin(time * 0.4) * 0.12);
        pulses.forEach((m, i) => {
          m.visible = r > 0.3;
          const pts = paths[i];
          const [px, pz] = pts[Math.floor(((time * 0.45 + i * 0.33) % 1) * (pts.length - 1))];
          m.position.set(px, 0.04, pz);
        });
      };
    },
  };

  const intro: Drawing = {
    center: [0, 0],
    strokes: [
      { pts: [[-1.3, 0], [1.3, 0]], accent: true },
      { pts: [[0, -1.3], [0, 1.3]], accent: true },
    ],
  };
  const outro: Drawing = {
    center: [0, 0],
    strokes: centers.map(([cx, cz]) => {
      const d = Math.hypot(cx, cz);
      return { pts: [[(cx / d) * 1.8, (cz / d) * 1.8], [(cx / d) * (d - 3.4), (cz / d) * (d - 3.4)]] as P2[], accent: true };
    }),
  };
  return { intro, chapters: [design, brand, structure, exposure, technology], outro };
}

// ------------------------------------------------------------------ the hand
/** A capsule that tapers from r0 (at a) to r1 (at b): the basic unit of a finger. */
function taperedCapsule(r0: number, r1: number, len: number) {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 8; i++) {
    const a = -Math.PI / 2 + (i / 8) * (Math.PI / 2);
    pts.push(new THREE.Vector2(Math.max(1e-4, r0 * Math.cos(a)), r0 * Math.sin(a)));
  }
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2);
    pts.push(new THREE.Vector2(Math.max(1e-4, r1 * Math.cos(a)), len + r1 * Math.sin(a)));
  }
  const g = new THREE.LatheGeometry(pts, 36);
  g.computeVertexNormals();
  return g;
}

/**
 * A right hand holding the pen in a tripod grip, with deep brown skin: richer on the back of the
 * hand, warmer and lighter on the palm and finger pads, a soft sheen, nails, knuckles, the thumb's
 * muscle, a wrist and a dark knit sleeve. Built in the paper's frame with the pen tip at the origin.
 */
function buildHand(penBody: THREE.Material, penMetal: THREE.Material, penBand: THREE.Material) {
  const hand = new THREE.Group();
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const UP = v(0, 1, 0);

  const skin = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.46,
    sheen: 0.55,
    sheenRoughness: 0.45,
    sheenColor: new THREE.Color(0x9e6249), // soft light scattering at the edges
    clearcoat: 0.3,
    clearcoatRoughness: 0.5,
    specularIntensity: 0.55,
  });
  const nail = new THREE.MeshPhysicalMaterial({ color: 0xa97e6d, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 });
  const sleeve = new THREE.MeshPhysicalMaterial({
    color: 0x1c1b21,
    roughness: 0.92,
    sheen: 1,
    sheenRoughness: 0.8,
    sheenColor: new THREE.Color(0x4a4652),
  });

  const skins: THREE.Mesh[] = [];
  const place = (m: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => {
    m.position.copy(a);
    m.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
    m.castShadow = true;
    hand.add(m);
    return m;
  };
  const segment = (a: THREE.Vector3, b: THREE.Vector3, r0: number, r1 = r0, mat: THREE.Material = skin) => {
    const m = place(new THREE.Mesh(taperedCapsule(r0, r1, a.distanceTo(b)), mat), a, b);
    if (mat === skin) skins.push(m);
    return m;
  };
  const blob = (c: THREE.Vector3, r: THREE.Vector3, rot = new THREE.Euler()) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), skin);
    m.position.copy(c);
    m.scale.copy(r);
    m.rotation.copy(rot);
    m.castShadow = true;
    hand.add(m);
    skins.push(m);
  };
  /** A finger from tip to knuckle, with tapering radii, a knuckle bulge and a nail. */
  const finger = (pts: THREE.Vector3[], radii: number[], nailOut = UP) => {
    pts.slice(1).forEach((p, i) => segment(pts[i], p, radii[i], radii[i + 1]));
    // Nail: on the back of the last segment, just short of the tip.
    const axis = pts[1].clone().sub(pts[0]).normalize();
    const back = nailOut.clone().sub(axis.clone().multiplyScalar(nailOut.dot(axis))).normalize();
    const r = radii[0];
    const n = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), nail);
    n.scale.set(r * 0.66, r * 0.16, r * 1.1);
    n.position.copy(pts[0]).addScaledVector(axis, r * 1.1).addScaledVector(back, r * 0.88);
    n.quaternion.setFromRotationMatrix(
      new THREE.Matrix4().makeBasis(back.clone().cross(axis).normalize(), back, axis),
    );
    hand.add(n);
  };

  // The pen: tip at the origin, leaning back toward the hand.
  const dir = v(0.4, 0.78, 0.34).normalize();
  const at = (s: number) => dir.clone().multiplyScalar(s);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.26, 24), penMetal);
  cone.quaternion.setFromUnitVectors(v(0, -1, 0), dir.clone().negate());
  cone.position.copy(at(0.13));
  hand.add(cone);
  segment(at(0.3), at(3.3), 0.085, 0.085, penBody);
  segment(at(0.42), at(0.62), 0.092, 0.092, penBand);

  // Fingers, tip → knuckle. The back of the hand faces up and a little toward the viewer.
  const backOfHand = v(-0.15, 1, 0.35).normalize();
  finger([v(0.3, 0.95, 0.38), v(0.62, 1.38, 0.38), v(0.98, 1.74, 0.36), v(1.42, 1.62, 0.3)], [0.088, 0.1, 0.113, 0.13], backOfHand); // index
  finger([v(0.52, 0.8, 0.6), v(0.86, 0.98, 0.94), v(1.3, 1.08, 1.12), v(1.78, 1.2, 0.86)], [0.1, 0.12, 0.14, 0.17], v(0.2, 0.7, 0.7).normalize()); // thumb
  finger([v(0.4, 0.66, 0.1), v(0.66, 0.86, -0.2), v(1.06, 1.26, -0.28), v(1.55, 1.52, -0.04)], [0.09, 0.103, 0.116, 0.132], v(0.3, 0.9, -0.3).normalize()); // middle
  finger([v(0.98, 0.58, -0.44), v(0.98, 0.86, -0.64), v(1.28, 1.2, -0.6), v(1.66, 1.42, -0.38)], [0.085, 0.097, 0.109, 0.123], v(0.4, 0.5, -0.8).normalize()); // ring
  finger([v(1.3, 0.56, -0.74), v(1.28, 0.78, -0.88), v(1.48, 1.06, -0.86), v(1.76, 1.26, -0.68)], [0.074, 0.083, 0.093, 0.105], v(0.4, 0.5, -0.8).normalize()); // little

  // Palm and back of the hand: knuckle ridge, metacarpals, the thumb's muscle, the heel of the hand.
  segment(v(1.42, 1.62, 0.3), v(1.76, 1.26, -0.68), 0.14, 0.12);
  blob(v(2.05, 1.45, -0.02), v(0.62, 0.3, 0.68), new THREE.Euler(0.12, -0.35, -0.1));
  segment(v(1.42, 1.62, 0.3), v(2.42, 1.52, 0.32), 0.15, 0.24);
  segment(v(1.55, 1.52, -0.04), v(2.45, 1.48, 0.05), 0.14, 0.24);
  segment(v(1.66, 1.42, -0.38), v(2.42, 1.42, -0.15), 0.13, 0.22);
  segment(v(1.78, 1.2, 0.86), v(2.35, 1.34, 0.28), 0.19, 0.27); // thenar, along the thumb's base
  segment(v(1.76, 1.26, -0.68), v(2.38, 1.34, -0.3), 0.13, 0.24); // hypothenar
  // Wrist, then the forearm disappearing into a knit sleeve with a cuff.
  segment(v(2.4, 1.42, 0.12), v(4.4, 1.72, 1.72), 0.34, 0.44);
  const cuffA = v(3.85, 1.64, 1.28);
  const cuffB = v(6.6, 2.05, 3.5);
  segment(cuffA, cuffB, 0.55, 0.62, sleeve);
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.53, 0.07, 14, 40), sleeve);
  cuff.position.copy(cuffA).addScaledVector(cuffB.clone().sub(cuffA).normalize(), 0.12);
  cuff.quaternion.setFromUnitVectors(v(0, 0, 1), cuffB.clone().sub(cuffA).normalize());
  cuff.castShadow = true;
  hand.add(cuff);

  // Skin tone per vertex: deep brown on the back of the hand, warmer and lighter where the surface
  // faces the palm side (palm, finger pads, inner thumb).
  const deep = new THREE.Color(0x422a1f);
  const warm = new THREE.Color(0x623b2b);
  const palm = new THREE.Color(0xad7c69);
  const palmDir = v(0.1, -0.85, -0.5).normalize();
  const n = new THREE.Vector3();
  const c = new THREE.Color();
  skins.forEach((m) => {
    const g = m.geometry;
    const normals = g.attributes.normal;
    const colors = new Float32Array(normals.count * 3);
    for (let i = 0; i < normals.count; i++) {
      n.fromBufferAttribute(normals, i).applyQuaternion(m.quaternion).normalize();
      const f = THREE.MathUtils.smoothstep(n.dot(palmDir), 0.05, 0.75);
      c.lerpColors(deep, warm, THREE.MathUtils.smoothstep(n.dot(UP), -0.2, 0.9) * 0.5 + 0.25).lerp(palm, f * 0.85);
      colors.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  });
  return hand;
}

// ------------------------------------------------------------------ the scene
export default function DrawingScene({
  progress,
  onReady,
}: {
  /** Scroll progress 0..1 of the story (read every frame). */
  progress: { current: number };
  onReady?: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const readyRef = useRef(onReady);
  useEffect(() => {
    readyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(max-width: 767px)").matches;
    // On a first visit the intro portal plays first; start drawing once it has gone.
    const introDelay = document.querySelector(".intro:not([data-skip])") ? 2.4 : 0.5;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(INK, 1);
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(INK, 16, 42);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.35;

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 120);

    // Light: a warm desk lamp that follows the pen, a magenta rim, a faint cool fill.
    scene.add(new THREE.HemisphereLight(0x3a3340, 0x08080a, 0.55));
    const lamp = new THREE.SpotLight(0xffe2c2, 140, 34, 0.62, 0.85, 1.5);
    lamp.castShadow = true;
    lamp.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
    lamp.shadow.bias = -0.0004;
    lamp.shadow.normalBias = 0.02;
    lamp.shadow.radius = 6;
    scene.add(lamp, lamp.target);
    const rim = new THREE.DirectionalLight(0xd51f76, 1.4);
    rim.position.set(-6, 4, -8);
    scene.add(rim);

    // Paper: a dark drafting sheet with a faint grid.
    const gridCanvas = document.createElement("canvas");
    gridCanvas.width = gridCanvas.height = 256;
    const gc = gridCanvas.getContext("2d")!;
    gc.fillStyle = "#141316";
    gc.fillRect(0, 0, 256, 256);
    gc.strokeStyle = "rgba(255,240,225,0.07)";
    gc.lineWidth = 1;
    for (let i = 0; i <= 256; i += 32) {
      gc.beginPath();
      gc.moveTo(i + 0.5, 0);
      gc.lineTo(i + 0.5, 256);
      gc.moveTo(0, i + 0.5);
      gc.lineTo(256, i + 0.5);
      gc.stroke();
    }
    gc.strokeStyle = "rgba(255,240,225,0.13)";
    gc.strokeRect(0.5, 0.5, 255, 255);
    const gridTex = new THREE.CanvasTexture(gridCanvas);
    gridTex.wrapS = gridTex.wrapT = THREE.RepeatWrapping;
    gridTex.repeat.set(18, 18);
    gridTex.anisotropy = 8;
    gridTex.colorSpace = THREE.SRGBColorSpace;
    const paper = new THREE.Mesh(
      new THREE.PlaneGeometry(72, 72),
      new THREE.MeshStandardMaterial({ map: gridTex, roughness: 0.92, metalness: 0 }),
    );
    paper.rotation.x = -Math.PI / 2;
    paper.receiveShadow = true;
    scene.add(paper);

    // Materials.
    const glass = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      vertexColors: true,
      metalness: 0.15,
      roughness: 0.28,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0.94,
    });
    const clay = new THREE.MeshPhysicalMaterial({ color: 0xb9b0a6, roughness: 0.7, sheen: 0.4, sheenColor: new THREE.Color(0xffe3c8) });
    const penBody = new THREE.MeshPhysicalMaterial({ color: 0x141317, roughness: 0.25, metalness: 0.3, clearcoat: 1 });
    const penMetal = new THREE.MeshPhysicalMaterial({ color: 0xd8d4cc, metalness: 1, roughness: 0.22 });
    const penBand = new THREE.MeshPhysicalMaterial({ color: 0xef524d, metalness: 0.6, roughness: 0.3, emissive: 0x6a0e2a, emissiveIntensity: 0.4 });
    const kit: Kit = { glass, clay, ink: new THREE.Color(0xe6ddd1), signal: GRAD.map(([, c]) => c) };

    // Sketches and their 3D objects.
    const shapes = markShapes();
    const { intro, chapters, outro } = drawings(shapes);
    const all = [intro, ...chapters, outro];
    const inkMat = new LineMaterial({ color: 0xe6ddd1, linewidth: small ? 1.6 : 2.1, transparent: true, opacity: 0.92 });
    const accentMat = new LineMaterial({ color: 0xffffff, linewidth: small ? 2.2 : 2.8, vertexColors: true });
    type Built = {
      d: Drawing;
      lines: { line: Line2; n: number; pts: THREE.Vector3[]; len: number }[];
      plan: { kind: "draw" | "move"; i: number; from: THREE.Vector3; to: THREE.Vector3; len: number }[];
      total: number;
      update?: (r: number, time: number) => void;
    };
    const built: Built[] = all.map((d) => {
      const group = new THREE.Group();
      group.position.set(d.center[0], 0, d.center[1]);
      scene.add(group);
      const lines = d.strokes.map((st) => {
        const pts2 = resample(st.pts);
        const flat = pts2.flatMap(([x, z]) => [x, 0.012, z]);
        const geo = new LineGeometry();
        geo.setPositions(flat);
        if (st.accent) {
          const c = new THREE.Color();
          geo.setColors(pts2.flatMap((_, i) => gradientAt(i / Math.max(1, pts2.length - 1), c).toArray()));
        }
        const line = new Line2(geo, st.accent ? accentMat : inkMat);
        line.computeLineDistances();
        geo.instanceCount = 0;
        group.add(line);
        const pts = pts2.map(([x, z]) => new THREE.Vector3(x + d.center[0], 0, z + d.center[1]));
        return { line, n: pts2.length - 1, pts, len: lenOf(pts2) };
      });
      // Pen plan: draw each stroke, lifting to travel between them (travel counts for less).
      const plan: Built["plan"] = [];
      let total = 0;
      lines.forEach((l, i) => {
        if (i > 0) {
          const from = lines[i - 1].pts[lines[i - 1].pts.length - 1];
          const to = l.pts[0];
          const len = from.distanceTo(to) * 0.45;
          plan.push({ kind: "move", i, from, to, len });
          total += len;
        }
        plan.push({ kind: "draw", i, from: l.pts[0], to: l.pts[l.pts.length - 1], len: l.len });
        total += l.len;
      });
      const update = d.build?.(group, kit);
      return { d, lines, plan, total, update };
    });

    /** Draw a sketch up to k (0..1) and return where the pen is, and whether it is down. */
    const drawTo = (b: Built, k: number, out: THREE.Vector3) => {
      let dist = k * b.total;
      let down = false;
      b.lines.forEach((l) => (l.line.geometry.instanceCount = 0));
      out.copy(b.lines[0].pts[0]);
      for (const step of b.plan) {
        const l = b.lines[step.i];
        if (step.kind === "draw") {
          const f = clamp01(dist / step.len);
          const n = Math.floor(f * l.n);
          l.line.geometry.instanceCount = n;
          if (dist > 0) {
            const idx = Math.min(l.n, Math.floor(f * l.n));
            out.copy(l.pts[idx]);
            down = f < 1;
          }
        } else if (dist > 0) {
          const f = clamp01(dist / step.len);
          out.lerpVectors(step.from, step.to, easeInOut(f));
          out.y = Math.sin(Math.PI * f) * 0.35;
          down = false;
        }
        dist -= step.len;
        if (dist <= 0) break;
      }
      return down;
    };

    // The hand and the glowing nib.
    const hand = buildHand(penBody, penMetal, penBand);
    scene.add(hand);
    const nib = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfcaa1d).multiplyScalar(4) }));
    scene.add(nib);

    // Post: a soft bloom on the light sources only.
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.7, 0.55, 0.92);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());

    const resize = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      composer.setSize(w, h);
      bloom.resolution.set(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    // Camera shots: one per sketch (framed right of centre on wide screens, above centre on tall).
    const shot = (c: P2, dist = 1) => {
      const portrait = camera.aspect < 1;
      const target = new THREE.Vector3(c[0] - (portrait ? 0 : 2.6), 0.9, c[1] + (portrait ? 2.2 : 0.4));
      const pos = target.clone().add(new THREE.Vector3(1.2, 8.4, 9.2).multiplyScalar(dist * (portrait ? 1.6 : 1)));
      return { pos, target };
    };
    const overview = () => {
      const portrait = camera.aspect < 1;
      // Tall screens: aim below the table so the finished drawing sits in the top half, clear of the copy.
      const target = new THREE.Vector3(portrait ? 0 : -6.2, 0, portrait ? 10 : 0.8);
      return { pos: target.clone().add(new THREE.Vector3(0, portrait ? 70 : 27, portrait ? 22 : 12)), target };
    };
    const camPos = new THREE.Vector3();
    const camTarget = new THREE.Vector3();
    const wantPos = new THREE.Vector3();
    const wantTarget = new THREE.Vector3();
    {
      const s0 = shot(intro.center);
      camPos.copy(s0.pos);
      camTarget.copy(s0.target);
    }

    const pen = new THREE.Vector3();
    const penSmooth = new THREE.Vector3(2, 2, 2);
    const tmp = new THREE.Vector3();
    let pSmooth = progress.current;
    const t0 = performance.now();
    let raf = 0;
    let visible = true;
    let first = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      const time = reduced ? 0 : Math.max(0, now - t0) / 1000;
      pSmooth += (progress.current - pSmooth) * (reduced ? 1 : 0.075);
      const tl = timeline(pSmooth);

      // Intro "+" draws itself on arrival, then stays.
      const introK = reduced ? 1 : easeInOut((time - introDelay) / 2.2);
      let down = drawTo(built[0], introK, pen);
      let penSet = introK < 1;

      chapters.forEach((_, i) => {
        const b = built[i + 1];
        const c = tl.chapters[i];
        const d = drawTo(b, c.draw, tmp);
        if (c.draw > 0 && c.draw < 1) {
          pen.copy(tmp);
          down = d;
          penSet = true;
        }
        b.update?.(c.rise, time);
      });
      const ob = built[built.length - 1];
      const od = drawTo(ob, tl.outro.draw, tmp);
      if (tl.outro.draw > 0 && tl.outro.draw < 1) {
        pen.copy(tmp);
        down = od;
        penSet = true;
      }

      // Between sketches the hand lifts and drifts toward the next one.
      if (!penSet) {
        const { from, to, f } = tl.travel;
        const a = built[from + 1]; // -1 = the "+", 0..4 chapters, 5 = outro
        const z = to > CHAPTER_COUNT ? null : built[to + 1];
        const aEnd = a.lines[a.lines.length - 1].pts.at(-1)!;
        // First step aside to let the sketch rise, then travel (low, behind the camera's line).
        const aside = tmp.set(2.4, 0.9, 1.1);
        if (!z) {
          pen.copy(aEnd).add(aside.set(12, 9, 10).multiplyScalar(easeInOut(f)));
        } else if (f < 0.5) {
          pen.copy(aEnd).addScaledVector(aside, easeInOut(f / 0.5));
        } else {
          const g = (f - 0.5) / 0.5;
          pen.copy(aEnd).add(aside).lerp(z.lines[0].pts[0], easeInOut(g));
          pen.y += Math.sin(Math.PI * g) * 0.9;
        }
        down = false;
      }
      penSmooth.lerp(pen, first ? 1 : 0.22);
      hand.position.copy(penSmooth);
      if (!down) hand.position.y += 0.06;
      hand.rotation.set(0, Math.sin(time * 0.6) * 0.03, Math.sin(time * 0.8) * 0.02);
      nib.position.copy(hand.position);
      nib.visible = down;

      lamp.position.copy(penSmooth).add(tmp.set(-2.6, 9, 3.2));
      lamp.target.position.copy(penSmooth).add(tmp.set(-1.2, 0, -0.4));

      // Camera.
      const A = tl.cam.from < 0 ? shot(intro.center) : tl.cam.from >= CHAPTER_COUNT ? overview() : shot(chapters[tl.cam.from].center);
      const B = tl.cam.to < 0 ? shot(intro.center) : tl.cam.to >= CHAPTER_COUNT ? overview() : shot(chapters[tl.cam.to].center);
      const f = easeInOut(tl.cam.f);
      wantPos.lerpVectors(A.pos, B.pos, f);
      wantTarget.lerpVectors(A.target, B.target, f);
      wantPos.y += Math.sin(Math.PI * f) * 2.2; // a little crane move between shots
      camPos.lerp(wantPos, first ? 1 : 0.06);
      camTarget.lerp(wantTarget, first ? 1 : 0.06);
      camera.position.copy(camPos);
      camera.lookAt(camTarget);
      // Fog starts just past what the camera is looking at, however far back it pulls.
      const fog = scene.fog as THREE.Fog;
      fog.near = camPos.distanceTo(camTarget) + 4;
      fog.far = fog.near + 26;

      composer.render();
      if (first) {
        first = false;
        readyRef.current?.();
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => x.dispose());
      });
      gridTex.dispose();
      composer.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [progress]);

  return <div ref={host} className="absolute inset-0" aria-hidden="true" />;
}
