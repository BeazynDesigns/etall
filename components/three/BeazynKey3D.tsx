"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { MARK, MARK_GRADIENT } from "@/lib/brand/logo-paths";

/**
 * The hero key in 3D (after the Keystone pitch's key): the bow is the Beazyn "b" extruded in
 * gradient glass, the shaft and bit brushed metal. It assembles itself (the strokes of the "b" fly
 * in, the shaft extends, the bit drops), slides into the keyhole, pushes in and turns about its
 * own shaft, then floats and leans toward the pointer. The whole key pivots on its tip, which is
 * pinned to (tipX, tipY) of the canvas, so the tip always stays in the keyhole.
 *
 * Loaded only on capable desktops (HeroKey decides); everyone else keeps the SVG key.
 */
export default function BeazynKey3D({
  className = "",
  delay = 0,
  tipX,
  tipY,
  length,
  angle,
  onUnlock,
}: {
  className?: string;
  /** Seconds before the assembly starts. */
  delay?: number;
  /** Where the tip goes, as fractions of the canvas. */
  tipX: number;
  tipY: number;
  /** Key length as a fraction of the canvas height. */
  length: number;
  /** Downward slope toward the tip, in degrees. */
  angle: number;
  /** Fires once, as the key turns in the lock. */
  onUnlock?: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const unlockRef = useRef(onUnlock);
  useEffect(() => {
    unlockRef.current = onUnlock;
  }, [onUnlock]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.NeutralToneMapping; // keeps the brand gradient saturated
    renderer.toneMappingExposure = 1;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const DIST = 13;
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, DIST);

    // Lights: warm key from upper left, magenta rim from behind right, amber fill from below.
    scene.add(new THREE.AmbientLight(0xffe6d0, 0.25));
    const keyLight = new THREE.DirectionalLight(0xfff2e0, 1.5);
    keyLight.position.set(-5, 6, 7);
    scene.add(keyLight);
    const rim = new THREE.DirectionalLight(0xd51f76, 3.4);
    rim.position.set(6, 2, -6);
    scene.add(rim);
    const fill = new THREE.PointLight(0xfcaa1d, 26, 30);
    fill.position.set(2, -4, 5);
    scene.add(fill);

    // ---- Materials
    const glass = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      vertexColors: true,
      metalness: 0.15,
      roughness: 0.3,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0.97,
      envMapIntensity: 0.45,
    });
    const metal = new THREE.MeshPhysicalMaterial({
      color: 0xc9ccd6,
      metalness: 1,
      roughness: 0.26,
      clearcoat: 0.6,
      clearcoatRoughness: 0.2,
      envMapIntensity: 1.25,
    });
    const collarMetal = new THREE.MeshPhysicalMaterial({
      color: 0xd51f76,
      metalness: 0.85,
      roughness: 0.3,
      envMapIntensity: 1.1,
    });

    // ---- The bow: the "b" mark, one extruded piece per stroke, coloured top→bottom with the
    // brand gradient. Mark units are SVG px; (1160, 1110) is where the shaft leaves the bowl.
    const S = 2.6 / 712;
    const stops = MARK_GRADIENT.map(([o, c]) => [o, new THREE.Color(c)] as const);
    const gradientAt = (t: number, out: THREE.Color) => {
      for (let i = 1; i < stops.length; i++) {
        if (t <= stops[i][0]) {
          const [o0, c0] = stops[i - 1];
          const [o1, c1] = stops[i];
          return out.lerpColors(c0, c1, (t - o0) / (o1 - o0));
        }
      }
      return out.copy(stops[stops.length - 1][1]);
    };
    const svg = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${MARK}"/></svg>`);
    const shapes = svg.paths.flatMap((p) => SVGLoader.createShapes(p));
    const bow = new THREE.Group();
    bow.scale.set(S, -S, S); // SVG y runs down
    bow.position.x = -1.15;
    const c = new THREE.Color();
    const pieces = shapes.map((shape) => {
      const g = new THREE.ExtrudeGeometry(shape, {
        depth: 56,
        bevelEnabled: true,
        bevelThickness: 12,
        bevelSize: 6,
        bevelSegments: 4,
        curveSegments: 18,
      });
      g.translate(-1160, -1110, -28);
      const pos = g.attributes.position;
      const colors = new Float32Array(pos.count * 3);
      for (let i = 0; i < pos.count; i++) {
        gradientAt(THREE.MathUtils.clamp((pos.getY(i) + 1110 - 631) / 712, 0, 1), c);
        colors.set([c.r, c.g, c.b], i * 3);
      }
      g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      const m = new THREE.Mesh(g, glass);
      m.userData.from = new THREE.Vector3((Math.random() - 0.5) * 1400, (Math.random() - 0.5) * 900, 500 + Math.random() * 600);
      m.userData.spin = new THREE.Euler(Math.random() * 5, Math.random() * 5, Math.random() * 5);
      bow.add(m);
      return m;
    });

    // ---- Shaft, collars and bit (as Keystone's key). Key frame: x runs bow → tip.
    const body = new THREE.Group();
    body.add(bow);
    const shaftGroup = new THREE.Group();
    shaftGroup.position.x = -1.15;
    body.add(shaftGroup);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 4.4, 48, 1), metal);
    shaft.rotation.z = Math.PI / 2;
    shaft.position.x = 2.2;
    shaftGroup.add(shaft);
    const collarGeo = new THREE.TorusGeometry(0.3, 0.09, 20, 48);
    [0.15, 0.42].forEach((x) => {
      const collar = new THREE.Mesh(collarGeo, collarMetal);
      collar.rotation.y = Math.PI / 2;
      collar.position.x = x;
      shaftGroup.add(collar);
    });
    const tipBall = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 16), metal);
    tipBall.position.x = 4.4;
    shaftGroup.add(tipBall);
    const bit = new THREE.Group();
    const tooth = (w: number, h: number, x: number) => {
      const t = new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.22, 3, 0.04), metal);
      t.position.set(x, -h / 2 - 0.05, 0);
      bit.add(t);
    };
    tooth(0.34, 0.95, 3.0);
    tooth(0.26, 0.62, 3.32);
    tooth(0.34, 0.82, 3.62);
    tooth(0.22, 0.48, 3.92);
    const bitSpine = new THREE.Mesh(new RoundedBoxGeometry(1.25, 0.22, 0.22, 3, 0.05), metal);
    bitSpine.position.set(3.46, -0.12, 0);
    bit.add(bitSpine);
    shaftGroup.add(bit);

    // The tip (x = -1.15 + 4.4 + 0.2) becomes the origin, so every turn pivots on it.
    const TIP = 3.45;
    const KEY_LEN = TIP - (-1.15 - 470 * S);
    body.position.x = -TIP;
    const twist = new THREE.Group(); // spins about the shaft line (its x axis)
    twist.add(body);
    const lean = new THREE.Group(); // turns toward the camera, leans with the pointer
    lean.add(twist);
    const key = new THREE.Group(); // pinned at the tip, sloped down toward the lock
    key.add(lean);
    key.rotation.z = -THREE.MathUtils.degToRad(angle);
    scene.add(key);

    // Warm dust in the light.
    const N = 120;
    const dustPos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 14;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 9;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 5;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({ color: 0xffc58a, size: 0.03, transparent: true, opacity: 0.5, depthWrite: false });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    // ---- Sizing: pin the tip and scale the key to the requested on-screen length.
    const resize = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const perPx = (2 * DIST * Math.tan(THREE.MathUtils.degToRad(15))) / h;
      key.position.set((tipX - 0.5) * w * perPx, (0.5 - tipY) * h * perPx, 0);
      key.scale.setScalar((length * h * perPx) / KEY_LEN);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    // ---- Pointer
    const target = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * 2;
      target.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    // ---- Timeline (s): bow 0–1.6, shaft 1.0–2.1, bit 1.8–2.4, slide in 1.7–3.3,
    // push + turn 3.25–4.35 (unlock at the top of the turn), then float.
    const clamp01 = (t: number) => Math.min(Math.max(t, 0), 1);
    const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 4);
    const easeInOut = (t: number) => {
      const x = clamp01(t);
      return x < 0.5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2;
    };
    const t0 = performance.now() + delay * 1000;
    const look = { x: 0, y: 0 };
    let unlocked = false;
    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      const t = (now - t0) / 1000;

      pieces.forEach((p, i) => {
        const k = easeOut((t - i * 0.16) / 1.5);
        p.position.lerpVectors(p.userData.from, new THREE.Vector3(), k);
        const s = p.userData.spin as THREE.Euler;
        p.rotation.set(s.x * (1 - k), s.y * (1 - k), s.z * (1 - k));
        p.scale.setScalar(0.2 + 0.8 * k);
      });
      glass.opacity = 0.97 * clamp01(easeOut(t / 0.9) * 1.4);
      shaftGroup.scale.set(Math.max(0.001, easeOut((t - 1.0) / 1.1)), 1, 1);
      bit.scale.set(1, Math.max(0.001, easeOut((t - 1.8) / 0.6)), 1);

      // Slide along the key's own axis into the lock, then push in a touch.
      const slide = 1 - easeOut((t - 1.7) / 1.6);
      const push = easeInOut((t - 3.25) / 0.28) * 0.14;
      body.position.x = -TIP - slide * 2.6 + push;

      // The turn: a three-quarter twist and spring back, about the shaft.
      const k = clamp01((t - 3.45) / 0.9);
      const turned = k < 0.45 ? easeInOut(k / 0.45) : 1 - easeInOut((k - 0.45) / 0.55);
      if (!unlocked && k >= 0.4) {
        unlocked = true;
        unlockRef.current?.();
      }

      const idle = Math.max(0, t - 4.4);
      look.x += (target.x - look.x) * 0.04;
      look.y += (target.y - look.y) * 0.04;
      twist.rotation.x = -0.28 + turned * 1.35;
      lean.rotation.x = look.y * 0.1 + Math.sin(idle * 0.9) * 0.04;
      lean.rotation.y = -0.32 + look.x * 0.18 + Math.sin(idle * 0.45) * 0.06;
      lean.rotation.z = Math.sin(idle * 0.7) * 0.025;
      dust.rotation.y = t * 0.02;
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      scene.traverse((o) => (o as THREE.Mesh).geometry?.dispose?.());
      [glass, metal, collarMetal, dustMat].forEach((m) => m.dispose());
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [delay, tipX, tipY, length, angle]);

  return <div ref={host} className={className} aria-hidden="true" />;
}
