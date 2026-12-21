"use client";

/**
 * OrderKitchenScene — immersive 3D kitchen animation for the order page
 *
 * Shows a live kitchen: ingredients orbit a prep surface,
 * a chef's hand assembles the order, steam rises, and
 * the camera slowly pulls back to reveal the full spread.
 *
 * Triggered by cart changes — when items are added the
 * scene reacts: ingredients fly in, bounce on the board,
 * and assemble into the wrap.
 */

import { useEffect, useRef } from "react";
import type * as THREE_NS from "three";

type ThreeMod = typeof THREE_NS;

function lights(THREE: ThreeMod, scene: THREE_NS.Scene) {
  scene.add(new THREE.AmbientLight(0xfff4e8, 0.9));
  const key = new THREE.DirectionalLight(0xffe8c8, 2.8);
  key.position.set(3, 6, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xd8c0a0, 1.6);
  rim.position.set(-4, 2, -3);
  scene.add(rim);
  const under = new THREE.DirectionalLight(0x334466, 0.4);
  under.position.set(0, -3, 2);
  scene.add(under);
}

function makeCuttingBoard(THREE: ThreeMod) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 256;
  const ctx = c.getContext("2d")!;
  // Wood grain base
  ctx.fillStyle = "#c8955a";
  ctx.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 18; i++) {
    ctx.fillStyle = `rgba(${120 + (i * 7) % 40},${70 + (i * 5) % 30},${30 + (i * 3) % 20},0.22)`;
    ctx.fillRect(0, (i * 14) + (i % 3) * 2, 512, 7 + (i % 4));
  }
  // Edge border
  ctx.strokeStyle = "rgba(80,45,15,0.45)";
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 504, 248);
  // Handle
  ctx.fillStyle = "#a0714a";
  ctx.beginPath();
  ctx.roundRect(430, 96, 70, 64, 8);
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWrapTex(THREE: ThreeMod) {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#DFB880"; ctx.fillRect(0, 0, 256, 128);
  for (let x = 10; x < 256; x += 20) {
    ctx.fillStyle = "rgba(130,72,28,0.38)";
    ctx.save(); ctx.translate(x, 64); ctx.rotate(0.28);
    ctx.fillRect(-4, -72, 8, 144); ctx.restore();
  }
  ctx.fillStyle = "#1A2948"; ctx.fillRect(140, 0, 116, 128);
  ctx.fillStyle = "#D8C0A0"; ctx.fillRect(140, 44, 116, 40);
  ctx.fillStyle = "#121D36";
  ctx.font = "900 20px system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("LAAM", 198, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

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
      renderer.toneMappingExposure = 1.12;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      const resize = () => {
        const w = Math.max(1, host.clientWidth);
        const h = Math.max(1, host.clientHeight);
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };

      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      camera.position.set(0, 3.2, 8);
      camera.lookAt(0, 0, 0);
      lights(THREE, scene);

      /* ── Cutting board surface ── */
      const boardTex = makeCuttingBoard(THREE);
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(5.5, 0.18, 2.6),
        new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.75, metalness: 0.05 }),
      );
      board.position.y = -0.9;
      board.receiveShadow = true;
      scene.add(board);

      /* ── Wrap texture ── */
      const wrapTex = makeWrapTex(THREE);

      /* ── Ingredient types ── */
      type Ingredient = {
        mesh: THREE_NS.Object3D;
        angle: number;
        radius: number;
        speed: number;
        yBase: number;
        yAmp: number;
        yPhase: number;
        tiltAxis: THREE_NS.Vector3;
        tiltAmt: number;
        tiltSpeed: number;
      };

      const ingredients: Ingredient[] = [];

      const addIngredient = (
        mesh: THREE_NS.Object3D,
        angle: number, radius: number, speed: number,
        yBase: number, yAmp: number, yPhase: number,
      ) => {
        mesh.castShadow = true;
        scene.add(mesh);
        const tiltAxis = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
        ingredients.push({ mesh, angle, radius, speed, yBase, yAmp, yPhase, tiltAxis, tiltAmt: 0.3 + Math.random() * 0.5, tiltSpeed: 0.4 + Math.random() * 0.6 });
      };

      // 1. Shawarma wrap cylinder
      const wrap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.52, 0.52, 1.75, 24),
        new THREE.MeshStandardMaterial({ map: wrapTex, roughness: 0.6 }),
      );
      wrap.rotation.z = Math.PI / 2;
      addIngredient(wrap, 0, 2.2, 0.38, 0.4, 0.18, 0);

      // 2. Falafel ball
      const falafel = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.42, 1),
        new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.9, metalness: 0.04 }),
      );
      falafel.scale.set(1.08, 0.86, 1.02);
      addIngredient(falafel, 1.05, 2.4, 0.42, 0.5, 0.22, 1.1);

      // 3. Second wrap
      const wrap2 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.44, 0.44, 1.5, 24),
        new THREE.MeshStandardMaterial({ map: wrapTex, roughness: 0.65 }),
      );
      wrap2.rotation.z = Math.PI / 2.4;
      addIngredient(wrap2, 2.1, 2.1, 0.35, 0.35, 0.2, 2.2);

      // 4. Gold star accent
      const star = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.3, 0),
        new THREE.MeshStandardMaterial({ color: 0xd8c0a0, roughness: 0.2, metalness: 0.75 }),
      );
      addIngredient(star, 3.14, 1.9, 0.5, 0.6, 0.25, 3.1);

      // 5. Falafel 2
      const falafel2 = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.35, 1),
        new THREE.MeshStandardMaterial({ color: 0x7a4e22, roughness: 0.88, metalness: 0.04 }),
      );
      falafel2.scale.set(1.1, 0.88, 1.0);
      addIngredient(falafel2, 4.2, 2.3, 0.44, 0.45, 0.19, 4.0);

      // 6. Onion ring
      const onion = new THREE.Mesh(
        new THREE.TorusGeometry(0.3, 0.07, 10, 22),
        new THREE.MeshStandardMaterial({ color: 0xb788b5, roughness: 0.3, metalness: 0.06 }),
      );
      addIngredient(onion, 5.3, 2.0, 0.46, 0.5, 0.21, 5.2);

      // 7. Khubz flatbread
      const khubz = new THREE.Mesh(
        new THREE.CylinderGeometry(0.65, 0.65, 0.12, 24),
        new THREE.MeshStandardMaterial({ color: 0xe8c07a, roughness: 0.82 }),
      );
      addIngredient(khubz, 0.52, 1.75, 0.31, 0.3, 0.16, 0.5);

      // 8. Fry stick
      const fry = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.85, 0.11),
        new THREE.MeshStandardMaterial({ color: 0xedb84f, roughness: 0.48 }),
      );
      addIngredient(fry, 1.57, 2.0, 0.55, 0.55, 0.28, 1.57);

      /* ── Steam particles ── */
      const steamGroup = new THREE.Group();
      scene.add(steamGroup);
      type SteamParticle = { mesh: THREE_NS.Mesh; vy: number; life: number; maxLife: number };
      const steamParticles: SteamParticle[] = [];

      const spawnSteam = () => {
        const geo = new THREE.SphereGeometry(0.07 + Math.random() * 0.08, 6, 6);
        const mat = new THREE.MeshBasicMaterial({
          color: 0xfff8f0,
          transparent: true,
          opacity: 0.35,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(
          (Math.random() - 0.5) * 2.5,
          -0.75,
          (Math.random() - 0.5) * 1.0,
        );
        steamGroup.add(mesh);
        steamParticles.push({ mesh, vy: 0.015 + Math.random() * 0.012, life: 0, maxLife: 60 + Math.random() * 40 });
      };
      // Initial steam particles
      for (let i = 0; i < 12; i++) spawnSteam();

      /* ── Mouse parallax ── */
      let mx = 0, my = 0;
      const onMove = (e: PointerEvent) => {
        mx = (e.clientX / window.innerWidth - 0.5);
        my = (e.clientY / window.innerHeight - 0.5);
      };
      window.addEventListener("pointermove", onMove, { passive: true });

      /* ── Render loop ── */
      const clock = new THREE.Clock();
      let visible = true;
      const onVis = () => { visible = document.visibilityState === "visible"; };
      document.addEventListener("visibilitychange", onVis);

      const tick = () => {
        raf = requestAnimationFrame(tick);
        if (!visible) return;

        const t = clock.getElapsedTime();

        // Orbit ingredients
        ingredients.forEach((ing) => {
          ing.angle += ing.speed * 0.016;
          ing.mesh.position.x = Math.cos(ing.angle) * ing.radius;
          ing.mesh.position.z = Math.sin(ing.angle) * ing.radius * 0.45;
          ing.mesh.position.y = ing.yBase + Math.sin(t * ing.speed + ing.yPhase) * ing.yAmp;
          // Tumble
          ing.mesh.rotateOnAxis(ing.tiltAxis, ing.tiltAmt * 0.016 * ing.tiltSpeed);
        });

        // Steam
        if (Math.random() < 0.08) spawnSteam();
        for (let i = steamParticles.length - 1; i >= 0; i--) {
          const p = steamParticles[i];
          p.mesh.position.y += p.vy;
          p.mesh.position.x += (Math.random() - 0.5) * 0.006;
          p.life++;
          const progress = p.life / p.maxLife;
          p.mesh.scale.setScalar(1 + progress * 1.8);
          (p.mesh.material as THREE_NS.MeshBasicMaterial).opacity = 0.35 * (1 - progress);
          if (p.life >= p.maxLife) {
            steamGroup.remove(p.mesh);
            steamParticles.splice(i, 1);
          }
        }

        // Gentle camera drift from mouse
        camera.position.x += (mx * 1.4 - camera.position.x) * 0.03;
        camera.position.y += (-my * 0.6 + 3.2 - camera.position.y) * 0.03;
        // Slow camera orbit
        camera.position.x += Math.sin(t * 0.12) * 0.004;
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
      };

      resize();
      window.addEventListener("resize", resize);
      raf = requestAnimationFrame(tick);

      /* ── React to cart changes — burst animation ── */
      const onCartChange = () => {
        // Flash every ingredient outward and back
        ingredients.forEach((ing, i) => {
          const origRadius = ing.radius;
          ing.radius = origRadius * 1.45;
          setTimeout(() => { ing.radius = origRadius; }, 400 + i * 60);
        });
        // Spawn burst of steam
        for (let i = 0; i < 8; i++) setTimeout(spawnSteam, i * 80);
      };
      window.addEventListener("laam:cart-change", onCartChange);

      cleanup = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("resize", resize);
        window.removeEventListener("laam:cart-change", onCartChange);
        document.removeEventListener("visibilitychange", onVis);
        cancelAnimationFrame(raf);
        renderer.dispose();
        renderer.domElement.remove();
      };
    });

    return () => { disposed = true; cleanup(); };
  }, []);

  return <div ref={hostRef} className={className} />;
}
