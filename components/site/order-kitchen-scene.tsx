"use client";

/**
 * OrderKitchenScene — LAAM Bakery live kitchen animation
 *
 * Unique 3D objects matching the actual menu:
 *   - Croissant (curved torus-knot shape)
 *   - Baguette (long tapered cylinder)
 *   - Whole cake (layered cylinders with frosting)
 *   - Glazed donut (torus with glaze drip)
 *   - Cinnamon roll (spiral disc)
 *   - Cupcake (cylinder + dome top + swirl)
 *   - Pizza slice (wedge)
 *   - Karak tea cup (cylinder with handle)
 *   - Fresh juice glass (tapered cylinder)
 *   - Danish pastry (twisted shape)
 *
 * Behaviours:
 *   - Each item orbits the cutting board at a unique radius/speed/height
 *   - Live steam rises from the board surface
 *   - Clicking anywhere fires a "kitchen burst" (items scatter, steam explodes)
 *   - Mouse moves the camera with parallax
 *   - Cart add → items burst outward and spin faster briefly
 */

import { useEffect, useRef } from "react";
import type * as T from "three";
// DoubleSide needs to be imported as a value
const DoubleSide = 2; // THREE.DoubleSide = 2

type Three = typeof T;

/* ── Lights ──────────────────────────────────────────────────────────────── */
function addLights(THREE: Three, scene: T.Scene) {
  scene.add(new THREE.AmbientLight(0xfff8f0, 1.0));
  const key = new THREE.DirectionalLight(0xffe8c0, 2.6);
  key.position.set(4, 7, 5); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffd4a0, 1.4);
  rim.position.set(-5, 2, -4); scene.add(rim);
  const fill = new THREE.DirectionalLight(0x8899cc, 0.5);
  fill.position.set(0, -3, 3); scene.add(fill);
  // Warm under-light — simulates oven glow
  const oven = new THREE.PointLight(0xff6600, 0.8, 8);
  oven.position.set(0, -1.5, 0); scene.add(oven);
}

/* ── Wood board texture ───────────────────────────────────────────────────── */
function boardTex(THREE: Three) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 256;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "#c8955a"); grad.addColorStop(1, "#b07a44");
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 22; i++) {
    ctx.fillStyle = `rgba(${100 + (i * 9) % 50},${55 + (i * 7) % 35},${20 + (i * 4) % 20},0.19)`;
    ctx.fillRect(0, i * 12 + (i % 3) * 2, 512, 6 + (i % 4));
  }
  ctx.strokeStyle = "rgba(70,38,10,0.4)"; ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 502, 246);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ── Individual food constructors ─────────────────────────────────────────── */

/** 🥐 Croissant — golden curved crescent using TorusGeometry clipped */
function makeCroissant(THREE: Three): T.Object3D {
  const g = new THREE.Group();
  // Body: a large torus arc (half visible)
  const body = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.18, 10, 24, Math.PI * 1.35),
    new THREE.MeshStandardMaterial({ color: 0xe8a040, roughness: 0.72, metalness: 0.06 }),
  );
  body.rotation.z = Math.PI * 0.1;
  g.add(body);
  // Darker baked ridge
  const ridge = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.07, 6, 20, Math.PI * 1.3),
    new THREE.MeshStandardMaterial({ color: 0xb8641a, roughness: 0.85 }),
  );
  ridge.rotation.z = Math.PI * 0.12;
  ridge.position.z = 0.12;
  g.add(ridge);
  g.scale.setScalar(0.95);
  return g;
}

/** 🥖 Baguette — long tapered cylinder with score marks */
function makeBaguette(THREE: Three): T.Object3D {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.08, 2.1, 12),
    new THREE.MeshStandardMaterial({ color: 0xd4922a, roughness: 0.78, metalness: 0.04 }),
  );
  body.rotation.z = Math.PI / 2;
  g.add(body);
  // Score lines
  for (let i = 0; i < 5; i++) {
    const score = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.015, 0.015),
      new THREE.MeshStandardMaterial({ color: 0x8b4a10 }),
    );
    score.position.set(-0.7 + i * 0.35, 0.09, 0.09);
    score.rotation.z = 0.35;
    g.add(score);
  }
  return g;
}

/** 🎂 Cake — layered with frosting and candle */
function makeCake(THREE: Three): T.Object3D {
  const g = new THREE.Group();
  // Bottom layer
  const bot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.52, 0.42, 20),
    new THREE.MeshStandardMaterial({ color: 0xd4522a, roughness: 0.65 }),
  );
  bot.position.y = -0.21;
  g.add(bot);
  // Frosting bottom
  const frostBot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.55, 0.06, 20),
    new THREE.MeshStandardMaterial({ color: 0xfff0e8, roughness: 0.35 }),
  );
  frostBot.position.y = 0.0;
  g.add(frostBot);
  // Top layer
  const top = new THREE.Mesh(
    new THREE.CylinderGeometry(0.44, 0.44, 0.38, 20),
    new THREE.MeshStandardMaterial({ color: 0xc03a1e, roughness: 0.65 }),
  );
  top.position.y = 0.4;
  g.add(top);
  // Frosting top dome
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
    new THREE.MeshStandardMaterial({ color: 0xfff4f0, roughness: 0.28 }),
  );
  dome.position.y = 0.6;
  g.add(dome);
  // Candle
  const candle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 0.3, 8),
    new THREE.MeshStandardMaterial({ color: 0xffe44a }),
  );
  candle.position.y = 0.9;
  g.add(candle);
  // Flame
  const flame = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xff7700, emissive: new THREE.Color(0xff5500), emissiveIntensity: 1.5, roughness: 0.2 }),
  );
  flame.scale.set(1, 1.6, 1);
  flame.position.y = 1.12;
  g.add(flame);
  g.scale.setScalar(0.78);
  return g;
}

/** 🍩 Glazed Donut — torus with colored glaze */
function makeDonut(THREE: Three): T.Object3D {
  const g = new THREE.Group();
  const dough = new THREE.Mesh(
    new THREE.TorusGeometry(0.4, 0.22, 14, 28),
    new THREE.MeshStandardMaterial({ color: 0xe8b56a, roughness: 0.75, metalness: 0.04 }),
  );
  g.add(dough);
  // Glaze layer (slightly larger torus, top half)
  const glaze = new THREE.Mesh(
    new THREE.TorusGeometry(0.4, 0.24, 14, 28, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xff6b8a, roughness: 0.22, metalness: 0.08, transparent: true, opacity: 0.92 }),
  );
  glaze.rotation.x = Math.PI * 0.5;
  glaze.position.y = 0.08;
  g.add(glaze);
  // Sprinkles
  const spColors = [0xff4466, 0x44aaff, 0xffdd00, 0x44cc66, 0xff8800];
  for (let i = 0; i < 12; i++) {
    const sp = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.03, 0.12),
      new THREE.MeshStandardMaterial({ color: spColors[i % spColors.length] }),
    );
    const a = (i / 12) * Math.PI * 2;
    sp.position.set(Math.cos(a) * 0.38, 0.22, Math.sin(a) * 0.38);
    sp.rotation.y = a + Math.random() * 0.8;
    g.add(sp);
  }
  g.scale.setScalar(0.9);
  return g;
}

/** 🧁 Cupcake — with swirl frosting top */
function makeCupcake(THREE: Three): T.Object3D {
  const g = new THREE.Group();
  // Wrapper
  const wrap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.22, 0.42, 16),
    new THREE.MeshStandardMaterial({ color: 0xe8c0d8, roughness: 0.5 }),
  );
  wrap.position.y = -0.21;
  g.add(wrap);
  // Cake body
  const cake = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.28, 0.32, 16),
    new THREE.MeshStandardMaterial({ color: 0xd4823c, roughness: 0.7 }),
  );
  cake.position.y = 0.05;
  g.add(cake);
  // Frosting swirl — stack of shrinking tori
  const frostColor = 0xffc0d4;
  for (let i = 0; i < 4; i++) {
    const r = 0.26 - i * 0.055;
    const swirl = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.07 - i * 0.012, 8, 20),
      new THREE.MeshStandardMaterial({ color: frostColor, roughness: 0.28 }),
    );
    swirl.position.y = 0.26 + i * 0.1;
    swirl.rotation.x = Math.PI / 2;
    g.add(swirl);
  }
  // Cherry on top
  const cherry = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xdd1133, roughness: 0.3, metalness: 0.1 }),
  );
  cherry.position.y = 0.74;
  g.add(cherry);
  g.scale.setScalar(0.88);
  return g;
}

/** 🍕 Pizza slice — wedge shape with toppings */
function makePizzaSlice(THREE: Three): T.Object3D {
  const g = new THREE.Group();
  // Crust wedge using CylinderGeometry arc
  const crust = new THREE.Mesh(
    new THREE.CylinderGeometry(0.72, 0.72, 0.1, 24, 1, false, 0, Math.PI * 0.42),
    new THREE.MeshStandardMaterial({ color: 0xe0a052, roughness: 0.82 }),
  );
  g.add(crust);
  // Sauce layer
  const sauce = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.65, 0.04, 24, 1, false, 0.03, Math.PI * 0.38),
    new THREE.MeshStandardMaterial({ color: 0xcc3322, roughness: 0.6 }),
  );
  sauce.position.y = 0.07;
  g.add(sauce);
  // Cheese
  const cheese = new THREE.Mesh(
    new THREE.CylinderGeometry(0.6, 0.6, 0.03, 24, 1, false, 0.05, Math.PI * 0.34),
    new THREE.MeshStandardMaterial({ color: 0xf4d060, roughness: 0.45 }),
  );
  cheese.position.y = 0.11;
  g.add(cheese);
  // Pepperoni dots
  for (let i = 0; i < 4; i++) {
    const a = 0.08 + i * 0.08;
    const r = 0.3 + (i % 2) * 0.2;
    const pep = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.07, 0.025, 10),
      new THREE.MeshStandardMaterial({ color: 0xaa2211, roughness: 0.5 }),
    );
    pep.position.set(Math.cos(a) * r, 0.14, Math.sin(a) * r);
    g.add(pep);
  }
  g.rotation.x = -0.1;
  return g;
}

/** ☕ Karak Tea Cup — ceramic cup with handle + saucer */
function makeKarakCup(THREE: Three): T.Object3D {
  const g = new THREE.Group();
  // Saucer
  const saucer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.42, 0.07, 20),
    new THREE.MeshStandardMaterial({ color: 0xf0e8d8, roughness: 0.3, metalness: 0.3 }),
  );
  saucer.position.y = -0.5;
  g.add(saucer);
  // Cup body
  const cup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.26, 0.72, 16, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xfff8f0, roughness: 0.25, metalness: 0.35, side: DoubleSide }),
  );
  cup.position.y = -0.1;
  g.add(cup);
  // Tea liquid
  const tea = new THREE.Mesh(
    new THREE.CylinderGeometry(0.29, 0.25, 0.55, 16),
    new THREE.MeshStandardMaterial({ color: 0xc07030, roughness: 0.2, metalness: 0.05 }),
  );
  tea.position.y = -0.16;
  g.add(tea);
  // Foam top
  const foam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.29, 0.29, 0.06, 16),
    new THREE.MeshStandardMaterial({ color: 0xf4e8d4, roughness: 0.65 }),
  );
  foam.position.y = 0.21;
  g.add(foam);
  // Handle
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.18, 0.04, 8, 16, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xeee8e0, roughness: 0.3, metalness: 0.3 }),
  );
  handle.position.set(0.38, -0.1, 0);
  handle.rotation.z = -Math.PI / 2;
  g.add(handle);
  g.scale.setScalar(0.82);
  return g;
}

/** 🧃 Fresh Juice Glass — with straw and lemon */
function makeJuiceGlass(THREE: Three): T.Object3D {
  const g = new THREE.Group();
  // Glass
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.24, 0.9, 16, 1, true),
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, roughness: 0.05, side: DoubleSide }),
  );
  g.add(glass);
  // Juice — orange
  const juice = new THREE.Mesh(
    new THREE.CylinderGeometry(0.29, 0.22, 0.7, 16),
    new THREE.MeshStandardMaterial({ color: 0xf59d2a, roughness: 0.18, metalness: 0.04 }),
  );
  juice.position.y = -0.1;
  g.add(juice);
  // Straw
  const straw = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 1.2, 8),
    new THREE.MeshStandardMaterial({ color: 0xf4ece0, roughness: 0.4 }),
  );
  straw.position.set(-0.14, 0.2, 0);
  straw.rotation.z = 0.18;
  g.add(straw);
  // Lemon slice on rim
  const lemon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.04, 20),
    new THREE.MeshStandardMaterial({ color: 0xf7d040, roughness: 0.42 }),
  );
  lemon.position.set(0.28, 0.46, 0.08);
  lemon.rotation.z = 0.9;
  g.add(lemon);
  g.scale.setScalar(0.85);
  return g;
}

/** 🥐 Danish Pastry — twisted figure-8 shape */
function makeDanish(THREE: Three): T.Object3D {
  const g = new THREE.Group();
  // Figure-8 from two overlapping tori
  const mat = new THREE.MeshStandardMaterial({ color: 0xe8b045, roughness: 0.7 });
  const left = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.11, 10, 20), mat);
  left.position.x = -0.26;
  g.add(left);
  const right = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.11, 10, 20), mat);
  right.position.x = 0.26;
  g.add(right);
  // Jam filling dots
  const jamMat = new THREE.MeshStandardMaterial({ color: 0xdd3344, roughness: 0.5 });
  [-0.26, 0.26].forEach((x) => {
    const jam = new THREE.Mesh(new THREE.CircleGeometry(0.1, 10), jamMat);
    jam.position.set(x, 0, 0.12);
    g.add(jam);
  });
  // Sugar glaze shimmer
  const glaze = new THREE.Mesh(
    new THREE.PlaneGeometry(0.8, 0.5),
    new THREE.MeshStandardMaterial({ color: 0xfff8e8, transparent: true, opacity: 0.35, roughness: 0.1 }),
  );
  glaze.position.z = 0.13;
  g.add(glaze);
  g.scale.setScalar(0.88);
  return g;
}

/** 🍞 Cinnamon Roll — spiral disc */
function makeCinnamonRoll(THREE: Three): T.Object3D {
  const g = new THREE.Group();
  // Base disc
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.5, 0.28, 20),
    new THREE.MeshStandardMaterial({ color: 0xe8b870, roughness: 0.75 }),
  );
  g.add(base);
  // Spiral rings (concentric tori)
  const spiralColors = [0xc87830, 0xd49040, 0xe0a850, 0xecc060];
  for (let i = 0; i < 4; i++) {
    const r = 0.38 - i * 0.085;
    const spiral = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.038, 6, 18),
      new THREE.MeshStandardMaterial({ color: spiralColors[i], roughness: 0.68 }),
    );
    spiral.rotation.x = Math.PI / 2;
    spiral.position.y = 0.15;
    g.add(spiral);
  }
  // Cream cheese frosting drizzle
  const frost = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.38, 0.045, 20),
    new THREE.MeshStandardMaterial({ color: 0xfff8f0, transparent: true, opacity: 0.88, roughness: 0.28 }),
  );
  frost.position.y = 0.17;
  g.add(frost);
  g.scale.setScalar(0.84);
  return g;
}

/* ── Main component ───────────────────────────────────────────────────────── */
export function OrderKitchenScene({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let disposed = false;
    let raf = 0;
    let cleanup = () => {};

    import("three").then((THREE) => {
      if (disposed || !host.isConnected) return;

      /* ── Renderer ── */
      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.14;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.style.cssText = "width:100%;height:100%;display:block;";
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
      camera.position.set(0, 3.5, 8.5);
      camera.lookAt(0, 0, 0);
      addLights(THREE, scene);

      /* ── Cutting board ── */
      const bt = boardTex(THREE);
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(6.5, 0.16, 2.8),
        new THREE.MeshStandardMaterial({ map: bt, roughness: 0.72, metalness: 0.04 }),
      );
      board.position.y = -1.0;
      board.receiveShadow = true;
      scene.add(board);

      /* ── Build all unique food items ── */
      type OrbitItem = {
        obj: T.Object3D;
        angle: number;
        radius: number;
        orbitSpeed: number;
        yBase: number;
        yAmp: number;
        yPhase: number;
        spinAxis: T.Vector3;
        spinSpeed: number;
        burstScale: number; // how much to burst on cart-add
      };

      const items: OrbitItem[] = [];

      const register = (
        obj: T.Object3D,
        angle: number,
        radius: number,
        orbitSpeed: number,
        yBase: number,
        yAmp: number,
        yPhase: number,
      ) => {
        obj.castShadow = true;
        scene.add(obj);
        items.push({
          obj, angle, radius, orbitSpeed, yBase, yAmp, yPhase,
          spinAxis: new THREE.Vector3(
            Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5,
          ).normalize(),
          spinSpeed: 0.3 + Math.random() * 0.5,
          burstScale: 1,
        });
      };

      // 10 unique items — evenly spaced, varied orbits
      register(makeCroissant(THREE),     0.0,  2.0, 0.40, 0.55, 0.20, 0.0);
      register(makeBaguette(THREE),      0.63, 2.5, 0.30, 0.40, 0.15, 1.0);
      register(makeCake(THREE),          1.26, 1.8, 0.45, 0.70, 0.22, 2.0);
      register(makeDonut(THREE),         1.89, 2.3, 0.38, 0.50, 0.18, 3.0);
      register(makeCupcake(THREE),       2.51, 2.0, 0.42, 0.60, 0.20, 4.0);
      register(makePizzaSlice(THREE),    3.14, 2.4, 0.33, 0.45, 0.17, 5.0);
      register(makeKarakCup(THREE),      3.77, 1.9, 0.48, 0.55, 0.22, 0.5);
      register(makeJuiceGlass(THREE),    4.40, 2.2, 0.36, 0.48, 0.19, 1.5);
      register(makeDanish(THREE),        5.03, 2.1, 0.41, 0.52, 0.21, 2.5);
      register(makeCinnamonRoll(THREE),  5.65, 1.95, 0.44, 0.58, 0.20, 3.5);

      /* ── Steam particles ── */
      type Steam = { mesh: T.Mesh; vy: number; life: number; max: number };
      const steams: Steam[] = [];
      const spawnSteam = (x = 0, z = 0) => {
        const m = new THREE.Mesh(
          new THREE.SphereGeometry(0.06 + Math.random() * 0.09, 5, 5),
          new THREE.MeshBasicMaterial({ color: 0xfff8f0, transparent: true, opacity: 0.38 }),
        );
        m.position.set(x + (Math.random() - 0.5) * 2.5, -0.9, z + (Math.random() - 0.5) * 1.0);
        scene.add(m);
        steams.push({ mesh: m, vy: 0.014 + Math.random() * 0.011, life: 0, max: 55 + Math.random() * 45 });
      };
      for (let i = 0; i < 14; i++) spawnSteam();

      /* ── Oven glow pulse ── */
      const ovenLight = scene.getObjectByProperty("type", "PointLight") as T.PointLight | undefined;

      /* ── Resize ── */
      const resize = () => {
        const w = Math.max(1, host.clientWidth);
        const h = Math.max(1, host.clientHeight);
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      window.addEventListener("resize", resize);

      /* ── Mouse ── */
      let mx = 0, my = 0;
      const onMove = (e: PointerEvent) => {
        mx = e.clientX / window.innerWidth - 0.5;
        my = e.clientY / window.innerHeight - 0.5;
      };
      window.addEventListener("pointermove", onMove, { passive: true });

      /* ── Click anywhere on scene — burst ── */
      let burst = 0;
      const onDown = () => { burst = 1; };
      renderer.domElement.addEventListener("pointerdown", onDown);

      /* ── Cart add ── */
      const onCart = () => {
        burst = 1.5;
        for (let i = 0; i < 10; i++) setTimeout(() => spawnSteam((Math.random() - 0.5) * 2, 0), i * 60);
      };
      window.addEventListener("laam:cart-change", onCart);

      /* ── Visibility ── */
      let paused = document.hidden;
      const onVis = () => { paused = document.hidden; };
      document.addEventListener("visibilitychange", onVis);

      /* ── Render loop ── */
      const clock = new THREE.Clock();
      const tick = () => {
        raf = requestAnimationFrame(tick);
        if (paused) return;
        const t = clock.getElapsedTime();

        // Decay burst
        burst *= 0.94;

        // Oven glow pulse
        if (ovenLight) ovenLight.intensity = 0.6 + Math.sin(t * 2.2) * 0.25;

        // Orbit + spin items
        items.forEach((it) => {
          it.angle += it.orbitSpeed * 0.014 * (1 + burst * 0.6);
          const r = it.radius * (1 + burst * 0.22);
          it.obj.position.x = Math.cos(it.angle) * r;
          it.obj.position.z = Math.sin(it.angle) * r * 0.42;
          it.obj.position.y = it.yBase + Math.sin(t * it.orbitSpeed + it.yPhase) * it.yAmp;
          it.obj.rotateOnAxis(it.spinAxis, it.spinSpeed * 0.014 * (1 + burst * 0.5));
        });

        // Steam
        if (Math.random() < 0.07) spawnSteam();
        for (let i = steams.length - 1; i >= 0; i--) {
          const p = steams[i];
          p.mesh.position.y += p.vy;
          p.mesh.position.x += (Math.random() - 0.5) * 0.007;
          p.life++;
          const prog = p.life / p.max;
          p.mesh.scale.setScalar(1 + prog * 2.2);
          (p.mesh.material as T.MeshBasicMaterial).opacity = 0.38 * (1 - prog);
          if (p.life >= p.max) { scene.remove(p.mesh); steams.splice(i, 1); }
        }

        // Camera parallax + slow orbit
        camera.position.x += (mx * 1.6 - camera.position.x) * 0.028;
        camera.position.y += (-my * 0.7 + 3.5 - camera.position.y) * 0.028;
        camera.position.x += Math.sin(t * 0.1) * 0.003;
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
      };
      raf = requestAnimationFrame(tick);

      cleanup = () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("resize", resize);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("laam:cart-change", onCart);
        document.removeEventListener("visibilitychange", onVis);
        renderer.domElement.removeEventListener("pointerdown", onDown);
        renderer.dispose();
        renderer.domElement.remove();
      };
    });

    return () => { disposed = true; cleanup(); };
  }, []);

  return <div ref={hostRef} className={className} />;
}
