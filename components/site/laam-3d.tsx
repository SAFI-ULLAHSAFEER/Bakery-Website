"use client";

import { useEffect, useRef, useState } from "react";
import type * as THREE_NS from "three";

type ThreeMod = typeof THREE_NS;

function createFlagTexture(THREE: ThreeMod, label = "LAAM") {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 140;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#1A2948";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#D8C0A0";
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);
    ctx.fillStyle = "#F4ECE0";
    ctx.font = "900 72px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, canvas.width / 2, canvas.height / 2 + 4);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWrapTexture(THREE: ThreeMod) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Toasted khubz gradient
    ctx.fillStyle = "#DFB880";
    ctx.fillRect(0, 0, 256, 128);
    // Grill marks
    ctx.fillStyle = "rgba(130, 72, 28, 0.42)";
    for (let x = 16; x < 256; x += 34) {
      ctx.save();
      ctx.translate(x, 64);
      ctx.rotate(0.28);
      ctx.fillRect(-5, -80, 10, 160);
      ctx.restore();
    }
    // Navy & sand LAAM paper band on one half
    ctx.fillStyle = "#1A2948";
    ctx.fillRect(142, 0, 114, 128);
    ctx.fillStyle = "#D8C0A0";
    ctx.fillRect(142, 42, 114, 44);
    ctx.fillStyle = "#121D36";
    ctx.font = "900 28px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("LAAM", 199, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createKhubzTexture(THREE: ThreeMod) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#E6C188";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = i % 3 === 0 ? "rgba(160, 96, 40, 0.35)" : "rgba(255, 240, 210, 0.35)";
      ctx.beginPath();
      ctx.ellipse(
        Math.random() * 256,
        Math.random() * 256,
        6 + Math.random() * 22,
        4 + Math.random() * 14,
        Math.random() * Math.PI,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    // Toasted sesame seeds
    ctx.fillStyle = "#FFF4D8";
    for (let i = 0; i < 36; i++) {
      ctx.beginPath();
      ctx.ellipse(Math.random() * 256, Math.random() * 256, 2.2, 4, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFalafelMesh(THREE: ThreeMod, radius = 0.28) {
  const mat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.92, metalness: 0.04 });
  const mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(radius, 1), mat);
  mesh.scale.set(1.08, 0.86, 1.02);
  return mesh;
}

function createPickleMesh(THREE: ThreeMod) {
  const mat = new THREE.MeshStandardMaterial({ color: 0x5c8032, roughness: 0.45, metalness: 0.06 });
  const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.42, 6, 12), mat);
  return mesh;
}

function createFryMesh(THREE: ThreeMod) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xedb84f, roughness: 0.52, metalness: 0.05 });
  return new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 0.11), mat);
}

function createTomatoMesh(THREE: ThreeMod) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xc83e2b, roughness: 0.28, metalness: 0.08 });
  return new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 20), mat);
}

function createOliveMesh(THREE: ThreeMod) {
  const mat = new THREE.MeshStandardMaterial({ color: 0x4b5c2a, roughness: 0.22, metalness: 0.14 });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), mat);
  mesh.scale.set(1, 1.25, 1);
  return mesh;
}

function createOnionRingMesh(THREE: ThreeMod) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xb788b5, roughness: 0.32, metalness: 0.05 });
  return new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.065, 12, 24), mat);
}

function createFlagSkewer(THREE: ThreeMod, flagTex: THREE_NS.Texture) {
  const group = new THREE.Group();
  const stick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.024, 2.35, 10),
    new THREE.MeshStandardMaterial({ color: 0xe6cda6, roughness: 0.55, metalness: 0.2 }),
  );
  stick.position.y = 0.75;
  group.add(stick);

  const flag = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.54),
    new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: 0.45 }),
  );
  flag.position.set(0.47, 1.56, 0);
  flag.name = "flag";
  group.add(flag);

  const finial = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xd8c0a0, roughness: 0.25, metalness: 0.65 }),
  );
  finial.position.y = 1.94;
  group.add(finial);
  return group;
}

function addStudioLights(THREE: ThreeMod, scene: THREE_NS.Scene) {
  scene.add(new THREE.AmbientLight(0xfef7ec, 0.85));
  const key = new THREE.DirectionalLight(0xfff1dc, 1.85);
  key.position.set(4, 6, 5);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0xd8c0a0, 1.15);
  rim.position.set(-5, 3, -3);
  scene.add(rim);

  const fill = new THREE.DirectionalLight(0x6b8fd4, 0.65);
  fill.position.set(0, -4, 3);
  scene.add(fill);
}

function setupRenderer(THREE: ThreeMod, container: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  const w = Math.max(1, container.clientWidth);
  const h = Math.max(1, container.clientHeight);
  renderer.setSize(w, h, false);
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.display = "block";
  container.appendChild(renderer.domElement);
  return { renderer, w, h };
}

function createShawarmaLayers(THREE: ThreeMod, khubzTex: THREE_NS.Texture, flagTex: THREE_NS.Texture) {
  // 01 Khubz base
  const khubz = new THREE.Group();
  const baseDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(1.42, 1.48, 0.36, 36),
    new THREE.MeshStandardMaterial({ map: khubzTex, roughness: 0.85 }),
  );
  baseDisc.position.y = -0.82;
  khubz.add(baseDisc);

  // 02 Layered roasted shawarma meat
  const meat = new THREE.Group();
  const meatColors = [0x9f4a28, 0xb85c34, 0x8d3e22, 0xc46d3a, 0xa8532a];
  for (let i = 0; i < 5; i++) {
    const r = 1.18 - i * 0.08;
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.96, r * 1.06, 0.2, 20),
      new THREE.MeshStandardMaterial({ color: meatColors[i], roughness: 0.68, metalness: 0.08 }),
    );
    disc.position.set(Math.sin(i * 1.7) * 0.07, -0.52 + i * 0.145, Math.cos(i * 2.1) * 0.06);
    disc.rotation.set(Math.sin(i) * 0.06, i * 0.7, Math.cos(i) * 0.05);
    meat.add(disc);
  }

  // 03 Creamy garlic toum swirl
  const sauce = new THREE.Group();
  const toumMat = new THREE.MeshStandardMaterial({ color: 0xfbf4e4, roughness: 0.32, metalness: 0.04 });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.13, 14, 28), toumMat);
  ring1.rotation.x = Math.PI / 2;
  ring1.position.y = 0.22;
  sauce.add(ring1);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.11, 14, 24), toumMat);
  ring2.rotation.x = Math.PI / 2;
  ring2.position.y = 0.28;
  sauce.add(ring2);
  const swirlTop = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), toumMat);
  swirlTop.scale.set(1, 0.65, 1);
  swirlTop.position.y = 0.34;
  sauce.add(swirlTop);

  // 04 Pickles, tomatoes & golden fries
  const toppings = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + 0.3;
    const fry = createFryMesh(THREE);
    fry.position.set(Math.cos(a) * 0.72, 0.42, Math.sin(a) * 0.72);
    fry.rotation.set(0.75 * Math.cos(a), a, 0.75 * Math.sin(a));
    toppings.add(fry);
  }
  const pickleA = createPickleMesh(THREE);
  pickleA.position.set(-0.55, 0.45, 0.38);
  pickleA.rotation.set(0.4, 0.6, 1.3);
  toppings.add(pickleA);
  const pickleB = createPickleMesh(THREE);
  pickleB.position.set(0.58, 0.44, -0.3);
  pickleB.rotation.set(-0.3, 0.2, -1.25);
  toppings.add(pickleB);
  const tomato = createTomatoMesh(THREE);
  tomato.position.set(0.25, 0.46, 0.56);
  tomato.rotation.set(0.28, 0, -0.22);
  toppings.add(tomato);
  const onion = createOnionRingMesh(THREE);
  onion.position.set(-0.38, 0.49, -0.42);
  onion.rotation.set(1.2, 0.3, 0.2);
  toppings.add(onion);

  // 05 Flag skewer crowning the top
  const flag = createFlagSkewer(THREE, flagTex);
  flag.position.y = 0.08;

  return { khubz, meat, sauce, toppings, flag };
}

/* ============================================================================
   1. HERO 3D SCENE — Floating LAAM Shawarma + Orbiting Ingredients
   ============================================================================ */
export function HeroScene3D({ className }: { className?: string }) {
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
      let renderer: THREE_NS.WebGLRenderer;
      let w = 1;
      let h = 1;
      try {
        ({ renderer, w, h } = setupRenderer(THREE, host));
      } catch {
        return;
      }

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 100);
      camera.position.set(0, 0.5, 8.6);
      addStudioLights(THREE, scene);

      const khubzTex = createKhubzTexture(THREE);
      const flagTex = createFlagTexture(THREE, "LAAM");
      const heroGroup = new THREE.Group();
      scene.add(heroGroup);

      const parts = createShawarmaLayers(THREE, khubzTex, flagTex);
      const centerStack = new THREE.Group();
      centerStack.add(parts.khubz, parts.meat, parts.sauce, parts.toppings, parts.flag);
      centerStack.position.y = -0.15;
      centerStack.scale.setScalar(1.08);
      heroGroup.add(centerStack);

      // Orbiting 3D ingredients (Bar Topas signature)
      type OrbitData = { mesh: THREE_NS.Object3D; r: number; angle: number; y: number; speed: number; tilt: number };
      const orbits: OrbitData[] = [];
      const items: [THREE_NS.Object3D, number, number, number, number][] = [
        [createFalafelMesh(THREE, 0.34), 2.85, 0.4, 0.65, 0.38],
        [createPickleMesh(THREE), 3.2, 1.5, -0.55, -0.32],
        [createOnionRingMesh(THREE), 2.95, 2.35, 0.9, 0.28],
        [createFryMesh(THREE), 3.4, 3.2, -0.15, -0.4],
        [createOliveMesh(THREE), 2.65, 4.1, 1.15, 0.42],
        [createTomatoMesh(THREE), 3.15, 4.95, -0.85, 0.3],
        [createFalafelMesh(THREE, 0.25), 2.7, 5.75, 0.15, -0.35],
        [createPickleMesh(THREE), 3.35, 0.95, -1.1, 0.24],
      ];

      items.forEach(([mesh, r, angle, y, speed]) => {
        scene.add(mesh);
        orbits.push({ mesh, r, angle, y, speed, tilt: Math.random() * Math.PI });
      });

      let mx = 0;
      let my = 0;
      let spinImpulse = 0;
      let burst = 0;
      let visible = true;

      const onMove = (e: PointerEvent) => {
        mx = (e.clientX / window.innerWidth - 0.5) * 2;
        my = (e.clientY / window.innerHeight - 0.5) * 2;
      };
      const onClick = () => {
        spinImpulse += 0.38;
        burst = 1.0;
      };
      const onResize = () => {
        const nw = Math.max(1, host.clientWidth);
        const nh = Math.max(1, host.clientHeight);
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh, false);
        const mobileScale = nw < 640 ? 0.72 : 1.08;
        centerStack.scale.setScalar(mobileScale);
      };
      onResize();

      const observer = new IntersectionObserver(
        (entries) => {
          visible = entries.some((entry) => entry.isIntersecting);
        },
        { threshold: 0.01 },
      );
      observer.observe(host);

      const clock = new THREE.Clock();
      const tick = () => {
        if (visible) {
          const t = clock.getElapsedTime();
          burst *= 0.92;
          spinImpulse *= 0.94;

          heroGroup.rotation.y += 0.006 + spinImpulse;
          heroGroup.rotation.x += (my * 0.22 - heroGroup.rotation.x) * 0.06;
          heroGroup.position.x += (mx * 0.38 - heroGroup.position.x) * 0.05;
          heroGroup.position.y = Math.sin(t * 1.45) * 0.16;

          const flag = parts.flag.getObjectByName("flag");
          if (flag) flag.rotation.y = Math.sin(t * 3.8) * 0.14;

          orbits.forEach((o, i) => {
            const rad = o.r * (1 + burst * 0.38);
            const a = o.angle + t * o.speed;
            o.mesh.position.set(
              Math.cos(a) * rad + mx * 0.25,
              o.y + Math.sin(t * 1.7 + i) * 0.26,
              Math.sin(a) * (rad * 0.45),
            );
            o.mesh.rotation.x = t * 0.65 + o.tilt;
            o.mesh.rotation.y = t * 0.8 + i;
          });

          renderer.render(scene, camera);
        }
        raf = window.requestAnimationFrame(tick);
      };

      window.addEventListener("pointermove", onMove, { passive: true });
      host.addEventListener("pointerdown", onClick);
      window.addEventListener("resize", onResize);
      raf = window.requestAnimationFrame(tick);

      cleanup = () => {
        window.cancelAnimationFrame(raf);
        observer.disconnect();
        window.removeEventListener("pointermove", onMove);
        host.removeEventListener("pointerdown", onClick);
        window.removeEventListener("resize", onResize);
        khubzTex.dispose();
        flagTex.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return <div ref={hostRef} className={className} />;
}

/* ============================================================================
   2. BUILDER 3D SCENE — Scroll-driven 5-layer 3D shawarma drop
   ============================================================================ */
export function BuilderScene3D({ className }: { className?: string }) {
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
      let renderer: THREE_NS.WebGLRenderer;
      let w = 1;
      let h = 1;
      try {
        ({ renderer, w, h } = setupRenderer(THREE, host));
      } catch {
        return;
      }

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100);
      camera.position.set(0, 1.4, 6.2);
      camera.lookAt(0, 0.15, 0);
      addStudioLights(THREE, scene);

      const khubzTex = createKhubzTexture(THREE);
      const flagTex = createFlagTexture(THREE, "LAAM");
      const stack = new THREE.Group();
      scene.add(stack);

      const parts = createShawarmaLayers(THREE, khubzTex, flagTex);
      const ordered = [parts.khubz, parts.meat, parts.sauce, parts.toppings, parts.flag];
      ordered.forEach((p) => stack.add(p));

      let targetProgress = 0;
      let smoothProgress = 0;
      let visible = true;

      const onProgress = (e: Event) => {
        const detail = (e as CustomEvent<number>).detail;
        if (typeof detail === "number") targetProgress = Math.max(0, Math.min(1, detail));
      };
      const onResize = () => {
        const nw = Math.max(1, host.clientWidth);
        const nh = Math.max(1, host.clientHeight);
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh, false);
      };

      const observer = new IntersectionObserver(
        (entries) => {
          visible = entries.some((entry) => entry.isIntersecting);
        },
        { threshold: 0.01 },
      );
      observer.observe(host);

      const easeOutBack = (t: number) => {
        const c1 = 1.70158;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
      };

      const clock = new THREE.Clock();
      const tick = () => {
        if (visible) {
          const t = clock.getElapsedTime();
          smoothProgress += (targetProgress - smoothProgress) * 0.14;

          ordered.forEach((layer, idx) => {
            const start = idx * 0.18;
            const local = Math.max(0, Math.min(1, (smoothProgress - start) / 0.22));
            const eased = easeOutBack(local);
            layer.position.y = (1 - Math.min(1.05, eased)) * 4.2;
            layer.scale.setScalar(0.75 + 0.25 * Math.min(1, local * 1.4));
            layer.visible = local > 0.01;
          });

          stack.rotation.y = smoothProgress * Math.PI * 1.85 + Math.sin(t * 0.9) * 0.08;
          stack.rotation.x = 0.08 + Math.sin(t * 0.7) * 0.04;

          const flag = parts.flag.getObjectByName("flag");
          if (flag) flag.rotation.y = Math.sin(t * 4.1) * 0.14;

          renderer.render(scene, camera);
        }
        raf = window.requestAnimationFrame(tick);
      };

      window.addEventListener("laam:build-progress", onProgress);
      window.addEventListener("resize", onResize);
      raf = window.requestAnimationFrame(tick);

      cleanup = () => {
        window.cancelAnimationFrame(raf);
        observer.disconnect();
        window.removeEventListener("laam:build-progress", onProgress);
        window.removeEventListener("resize", onResize);
        khubzTex.dispose();
        flagTex.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return <div ref={hostRef} className={className} />;
}

/* ============================================================================
   3. DRINKS 3D SCENE — Floating Karak Tea + Fresh Juice (Hours disc)
   ============================================================================ */
export function DrinksScene3D({ className }: { className?: string }) {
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
      let renderer: THREE_NS.WebGLRenderer;
      let w = 1;
      let h = 1;
      try {
        ({ renderer, w, h } = setupRenderer(THREE, host));
      } catch {
        return;
      }

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100);
      camera.position.set(0, 0.85, 6.2);
      camera.lookAt(0, 0, 0);
      addStudioLights(THREE, scene);

      // Karak Tea Cup on Saucer
      const karak = new THREE.Group();
      const saucer = new THREE.Mesh(
        new THREE.CylinderGeometry(0.95, 0.65, 0.12, 28),
        new THREE.MeshStandardMaterial({ color: 0xd8c0a0, roughness: 0.25, metalness: 0.45 }),
      );
      saucer.position.y = -0.82;
      karak.add(saucer);

      const cupOuter = new THREE.Mesh(
        new THREE.CylinderGeometry(0.62, 0.46, 1.38, 28, 1, true),
        new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.36,
          roughness: 0.08,
          side: THREE.DoubleSide,
        }),
      );
      cupOuter.position.y = -0.08;
      karak.add(cupOuter);

      const teaLiquid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.56, 0.42, 1.15, 24),
        new THREE.MeshStandardMaterial({ color: 0xc27b43, roughness: 0.22, metalness: 0.05 }),
      );
      teaLiquid.position.y = -0.16;
      karak.add(teaLiquid);

      const foam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.56, 0.56, 0.1, 24),
        new THREE.MeshStandardMaterial({ color: 0xf4e8d2, roughness: 0.72 }),
      );
      foam.position.y = 0.44;
      karak.add(foam);

      const handle = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.06, 10, 20, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0xd8c0a0, roughness: 0.25, metalness: 0.5 }),
      );
      handle.position.set(0.55, -0.05, 0);
      handle.rotation.z = -Math.PI / 2;
      karak.add(handle);

      karak.position.set(-0.92, -0.08, 0.2);
      karak.rotation.z = 0.08;
      scene.add(karak);

      // Fresh Mango / Orange Juice Glass
      const juice = new THREE.Group();
      const glass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.58, 0.44, 1.85, 28, 1, true),
        new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.34,
          roughness: 0.06,
          side: THREE.DoubleSide,
        }),
      );
      juice.add(glass);

      const liquid = new THREE.Mesh(
        new THREE.CylinderGeometry(0.52, 0.41, 1.5, 24),
        new THREE.MeshStandardMaterial({ color: 0xf59d2a, roughness: 0.18, metalness: 0.04 }),
      );
      liquid.position.y = -0.15;
      juice.add(liquid);

      const lemon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.3, 0.06, 20),
        new THREE.MeshStandardMaterial({ color: 0xf7d74f, roughness: 0.4 }),
      );
      lemon.position.set(0.42, 0.9, 0.1);
      lemon.rotation.set(1.2, 0.2, 0.5);
      juice.add(lemon);

      const straw = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 2.35, 10),
        new THREE.MeshStandardMaterial({ color: 0xf4ece0, roughness: 0.35 }),
      );
      straw.position.set(-0.18, 0.38, 0);
      straw.rotation.z = 0.22;
      juice.add(straw);

      juice.position.set(0.96, 0.18, -0.2);
      juice.rotation.z = -0.09;
      scene.add(juice);

      let visible = true;
      const onResize = () => {
        const nw = Math.max(1, host.clientWidth);
        const nh = Math.max(1, host.clientHeight);
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh, false);
      };
      const observer = new IntersectionObserver(
        (entries) => {
          visible = entries.some((entry) => entry.isIntersecting);
        },
        { threshold: 0.01 },
      );
      observer.observe(host);

      const clock = new THREE.Clock();
      const tick = () => {
        if (visible) {
          const t = clock.getElapsedTime();
          karak.position.y = -0.06 + Math.sin(t * 1.4) * 0.16;
          karak.rotation.y = Math.sin(t * 0.7) * 0.25;
          juice.position.y = 0.16 + Math.cos(t * 1.25) * 0.18;
          juice.rotation.y = -Math.sin(t * 0.8) * 0.25;
          renderer.render(scene, camera);
        }
        raf = window.requestAnimationFrame(tick);
      };

      window.addEventListener("resize", onResize);
      raf = window.requestAnimationFrame(tick);

      cleanup = () => {
        window.cancelAnimationFrame(raf);
        observer.disconnect();
        window.removeEventListener("resize", onResize);
        renderer.dispose();
        renderer.domElement.remove();
      };
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return <div ref={hostRef} className={className} />;
}

/* ============================================================================
   4. FOOTER 3D RAIN SCENE — Tumbling 3D Shawarma Wraps, Falafel & Stars
   ============================================================================ */
export function RainScene3D({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let disposed = false;
    let raf = 0;
    let cleanup = () => {};

    import("three").then((THREE) => {
      if (disposed || !host.isConnected) return;
      let renderer: THREE_NS.WebGLRenderer;
      let w = 1;
      let h = 1;
      try {
        ({ renderer, w, h } = setupRenderer(THREE, host));
      } catch {
        setFallback(true);
        return;
      }

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
      camera.position.set(0, 0, 11);
      addStudioLights(THREE, scene);

      const wrapTex = createWrapTexture(THREE);
      const wrapMat = new THREE.MeshStandardMaterial({ map: wrapTex, roughness: 0.65 });
      const wrapGeo = new THREE.CylinderGeometry(0.42, 0.42, 1.55, 20);
      const starMat = new THREE.MeshStandardMaterial({ color: 0xd8c0a0, roughness: 0.3, metalness: 0.55 });
      const starGeo = new THREE.OctahedronGeometry(0.28, 0);

      type Body = {
        mesh: THREE_NS.Object3D;
        vx: number;
        vy: number;
        rx: number;
        ry: number;
      };
      const bodies: Body[] = [];
      const count = 18;
      for (let i = 0; i < count; i++) {
        let mesh: THREE_NS.Object3D;
        if (i % 3 === 0) {
          mesh = new THREE.Mesh(wrapGeo, wrapMat);
          mesh.rotation.z = Math.PI / 2;
        } else if (i % 3 === 1) {
          mesh = createFalafelMesh(THREE, 0.38);
        } else {
          mesh = new THREE.Mesh(starGeo, starMat);
        }
        mesh.position.set((Math.random() - 0.5) * 18, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 3.5);
        scene.add(mesh);
        bodies.push({
          mesh,
          vx: (Math.random() - 0.5) * 0.015,
          vy: -(0.022 + Math.random() * 0.032),
          rx: (Math.random() - 0.5) * 0.022,
          ry: (Math.random() - 0.5) * 0.025,
        });
      }

      let visible = true;
      const blast = (e: PointerEvent) => {
        const rect = host.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 18;
        const ny = (0.5 - (e.clientY - rect.top) / rect.height) * 9;
        for (const b of bodies) {
          const dx = b.mesh.position.x - nx;
          const dy = b.mesh.position.y - ny;
          const dist = Math.hypot(dx, dy);
          if (dist < 4.5) {
            const f = (1 - dist / 4.5) * 0.24;
            b.vx += (dx / (dist || 1)) * f;
            b.vy = Math.abs(b.vy) + f * 1.15;
            b.rx += (Math.random() - 0.5) * 0.14;
            b.ry += (Math.random() - 0.5) * 0.14;
          }
        }
      };

      const onResize = () => {
        const nw = Math.max(1, host.clientWidth);
        const nh = Math.max(1, host.clientHeight);
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh, false);
      };

      const observer = new IntersectionObserver(
        (entries) => {
          visible = entries.some((entry) => entry.isIntersecting);
        },
        { threshold: 0.01 },
      );
      observer.observe(host);

      const tick = () => {
        if (visible) {
          for (const b of bodies) {
            b.mesh.position.x += b.vx;
            b.mesh.position.y += b.vy;
            b.vy = Math.max(-0.065, b.vy - 0.0012);
            b.vx *= 0.985;
            b.mesh.rotation.x += b.rx;
            b.mesh.rotation.y += b.ry;
            if (b.mesh.position.y < -6.2) {
              b.mesh.position.y = 6.2;
              b.mesh.position.x = (Math.random() - 0.5) * 18;
              b.vy = -(0.022 + Math.random() * 0.028);
            }
          }
          renderer.render(scene, camera);
        }
        raf = window.requestAnimationFrame(tick);
      };

      host.addEventListener("pointerdown", blast);
      window.addEventListener("resize", onResize);
      raf = window.requestAnimationFrame(tick);

      cleanup = () => {
        window.cancelAnimationFrame(raf);
        observer.disconnect();
        host.removeEventListener("pointerdown", blast);
        window.removeEventListener("resize", onResize);
        wrapTex.dispose();
        wrapGeo.dispose();
        starGeo.dispose();
        wrapMat.dispose();
        starMat.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  if (fallback) return null;
  return <div ref={hostRef} aria-hidden className={className} />;
}
