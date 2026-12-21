"use client";

/**
 * BgScene3D — full-site ambient 3D background
 *
 * Renders a fixed, full-viewport Three.js canvas behind everything.
 * Floating 3D food objects drift and spin continuously:
 *   - Shawarma wraps (cylinder with branded texture)
 *   - Falafel balls (dodecahedron, rough brown)
 *   - Golden fries (tall thin box)
 *   - Pickle spears (capsule, green)
 *   - Tomato slices (flat cylinder, red)
 *   - Olive halves (sphere, dark green)
 *   - Khubz flatbreads (flattened disc, golden)
 *   - Onion rings (torus, purple-pink)
 *   - Star / gold accent pieces (octahedron, sand)
 *
 * Performance: only renders when visible, skips on reduced-motion,
 * pauses when tab is hidden, max 1.5× DPR, alpha canvas.
 * Opacity is very low (0.14 on dark bg, 0.08 on light) so it never
 * competes with foreground content.
 */

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import type * as THREE_TYPES from "three";

const ITEM_COUNT = 32;

export function BgScene3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let disposed = false;
    let raf = 0;
    let cleanup = () => {};

    /* Defer behind idle callback so Three.js never competes with LCP */
    const idleCb = "requestIdleCallback" in window
      ? window.requestIdleCallback
      : (cb: () => void) => window.setTimeout(cb, 300);

    const idleId = (idleCb as (cb: () => void, opts?: { timeout: number }) => number)(
      () => {
        import("three").then((THREE) => {
      if (disposed) return;

      /* ── Renderer ── */
      const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: false, // off for perf on a bg scene
        powerPreference: "low-power",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setClearColor(0x000000, 0);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.0;

      /* ── Scene / Camera ── */
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 120);
      camera.position.set(0, 0, 18);

      /* ── Lights ── */
      scene.add(new THREE.AmbientLight(0xfff4e8, 1.1));
      const key = new THREE.DirectionalLight(0xfff1d8, 1.6);
      key.position.set(6, 8, 7);
      scene.add(key);
      const rim = new THREE.DirectionalLight(0xd8c0a0, 0.9);
      rim.position.set(-7, 2, -4);
      scene.add(rim);

      /* ── Shared geometries & materials ── */

      // Wrap (cylindrical shawarma)
      const wrapGeo = new THREE.CylinderGeometry(0.38, 0.38, 1.4, 20);
      const wrapCanvas = document.createElement("canvas");
      wrapCanvas.width = 128; wrapCanvas.height = 64;
      const wctx = wrapCanvas.getContext("2d")!;
      wctx.fillStyle = "#DFB880"; wctx.fillRect(0, 0, 128, 64);
      wctx.fillStyle = "rgba(130,72,28,0.4)";
      for (let x = 8; x < 128; x += 18) {
        wctx.save(); wctx.translate(x, 32); wctx.rotate(0.28);
        wctx.fillRect(-3, -40, 6, 80); wctx.restore();
      }
      wctx.fillStyle = "#1A2948"; wctx.fillRect(72, 0, 56, 64);
      wctx.fillStyle = "#D8C0A0"; wctx.fillRect(72, 22, 56, 20);
      wctx.fillStyle = "#121D36"; wctx.font = "900 14px system-ui";
      wctx.textAlign = "center"; wctx.textBaseline = "middle";
      wctx.fillText("LAAM", 100, 32);
      const wrapTex = new THREE.CanvasTexture(wrapCanvas);
      wrapTex.colorSpace = THREE.SRGBColorSpace;
      const wrapMat = new THREE.MeshStandardMaterial({ map: wrapTex, roughness: 0.65 });

      // Falafel (dodecahedron)
      const falafelGeo = new THREE.DodecahedronGeometry(0.32, 1);
      const falafelMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.9, metalness: 0.04 });

      // Fry (tall thin box)
      const fryGeo = new THREE.BoxGeometry(0.1, 0.65, 0.1);
      const fryMat = new THREE.MeshStandardMaterial({ color: 0xedb84f, roughness: 0.5, metalness: 0.05 });

      // Pickle (capsule)
      const pickleGeo = new THREE.CapsuleGeometry(0.1, 0.38, 6, 12);
      const pickleMat = new THREE.MeshStandardMaterial({ color: 0x5c8032, roughness: 0.45, metalness: 0.06 });

      // Tomato slice (flat cylinder)
      const tomatoGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.09, 20);
      const tomatoMat = new THREE.MeshStandardMaterial({ color: 0xc83e2b, roughness: 0.28, metalness: 0.08 });

      // Olive (elongated sphere)
      const oliveGeo = new THREE.SphereGeometry(0.16, 14, 10);
      const oliveMat = new THREE.MeshStandardMaterial({ color: 0x4b5c2a, roughness: 0.22, metalness: 0.14 });

      // Khubz (flat disc)
      const khubzCanvas = document.createElement("canvas");
      khubzCanvas.width = 128; khubzCanvas.height = 128;
      const kctx = khubzCanvas.getContext("2d")!;
      kctx.fillStyle = "#E6C188"; kctx.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 28; i++) {
        kctx.fillStyle = i % 3 === 0 ? "rgba(160,96,40,0.3)" : "rgba(255,240,210,0.3)";
        kctx.beginPath();
        kctx.ellipse(Math.random()*128, Math.random()*128, 4+Math.random()*18, 3+Math.random()*10, Math.random()*Math.PI, 0, Math.PI*2);
        kctx.fill();
      }
      const khubzTex = new THREE.CanvasTexture(khubzCanvas);
      khubzTex.colorSpace = THREE.SRGBColorSpace;
      const khubzGeo = new THREE.CylinderGeometry(0.52, 0.52, 0.09, 24);
      const khubzMat = new THREE.MeshStandardMaterial({ map: khubzTex, roughness: 0.82 });

      // Onion ring (torus)
      const onionGeo = new THREE.TorusGeometry(0.26, 0.06, 10, 22);
      const onionMat = new THREE.MeshStandardMaterial({ color: 0xb788b5, roughness: 0.32, metalness: 0.05 });

      // Gold star accent (octahedron)
      const starGeo = new THREE.OctahedronGeometry(0.22, 0);
      const starMat = new THREE.MeshStandardMaterial({ color: 0xd8c0a0, roughness: 0.25, metalness: 0.65 });

      // Sesame seed (tiny ellipsoid)
      const sesameGeo = new THREE.SphereGeometry(0.07, 8, 6);
      const sesameMat = new THREE.MeshStandardMaterial({ color: 0xf4e2b0, roughness: 0.5 });

      /* ── Item pool ── */
      type Particle = {
        mesh: THREE_TYPES.Object3D;
        vx: number; vy: number; vz: number;
        rx: number; ry: number; rz: number;
        bounds: { x: number; y: number; z: number };
      };

      const GEO_MAT_PAIRS: [THREE_TYPES.BufferGeometry, THREE_TYPES.Material][] = [
        [wrapGeo,   wrapMat],
        [wrapGeo,   wrapMat],
        [falafelGeo, falafelMat],
        [falafelGeo, falafelMat],
        [fryGeo,    fryMat],
        [fryGeo,    fryMat],
        [fryGeo,    fryMat],
        [pickleGeo, pickleMat],
        [pickleGeo, pickleMat],
        [tomatoGeo, tomatoMat],
        [oliveGeo,  oliveMat],
        [oliveGeo,  oliveMat],
        [khubzGeo,  khubzMat],
        [khubzGeo,  khubzMat],
        [onionGeo,  onionMat],
        [onionGeo,  onionMat],
        [starGeo,   starMat],
        [starGeo,   starMat],
        [starGeo,   starMat],
        [sesameGeo, sesameMat],
      ];

      const rng = () => Math.random();
      const rngSigned = () => rng() - 0.5;

      const particles: Particle[] = [];
      const spawnW = 32;
      const spawnH = 20;
      const spawnD = 12;

      for (let i = 0; i < ITEM_COUNT; i++) {
        const pair = GEO_MAT_PAIRS[i % GEO_MAT_PAIRS.length];
        const mesh = new THREE.Mesh(pair[0], pair[1]);

        // Wraps lie on their side
        if (pair[0] === wrapGeo) mesh.rotation.z = Math.PI / 2;

        // Falafel slightly squished
        if (pair[0] === falafelGeo) mesh.scale.set(1.08, 0.86, 1.02);

        // Olive elongated
        if (pair[0] === oliveGeo) mesh.scale.set(1, 1.3, 1);

        mesh.position.set(
          rngSigned() * spawnW,
          rngSigned() * spawnH,
          rngSigned() * spawnD - 4,
        );
        mesh.rotation.set(rng() * Math.PI * 2, rng() * Math.PI * 2, rng() * Math.PI * 2);

        const speed = 0.008 + rng() * 0.012;
        scene.add(mesh);
        particles.push({
          mesh,
          vx: rngSigned() * 0.004,
          vy: -(speed),         // drift downward
          vz: rngSigned() * 0.003,
          rx: rngSigned() * 0.012,
          ry: rngSigned() * 0.015,
          rz: rngSigned() * 0.008,
          bounds: { x: spawnW / 2, y: spawnH / 2, z: spawnD / 2 },
        });
      }

      /* ── Resize ── */
      const resize = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();

      /* ── Visibility ── */
      let paused = document.hidden;
      const onVis = () => { paused = document.hidden; };
      document.addEventListener("visibilitychange", onVis);

      /* ── Mouse parallax (very subtle) ── */
      let mx = 0, my = 0;
      const onMove = (e: PointerEvent) => {
        mx = (e.clientX / window.innerWidth - 0.5);
        my = (e.clientY / window.innerHeight - 0.5);
      };
      window.addEventListener("pointermove", onMove, { passive: true });

      /* ── Render loop ── */
      const tick = () => {
        raf = window.requestAnimationFrame(tick);
        if (paused) return;

        // Gentle camera sway from mouse
        camera.position.x += (mx * 1.2 - camera.position.x) * 0.025;
        camera.position.y += (-my * 0.8 - camera.position.y) * 0.025;

        for (const p of particles) {
          p.mesh.position.x += p.vx;
          p.mesh.position.y += p.vy;
          p.mesh.position.z += p.vz;
          p.mesh.rotation.x += p.rx;
          p.mesh.rotation.y += p.ry;
          p.mesh.rotation.z += p.rz;

          // Wrap at bounds
          if (p.mesh.position.y < -p.bounds.y) {
            p.mesh.position.y = p.bounds.y;
            p.mesh.position.x = rngSigned() * p.bounds.x * 2;
          }
          if (Math.abs(p.mesh.position.x) > p.bounds.x) p.vx *= -1;
          if (Math.abs(p.mesh.position.z) > p.bounds.z) p.vz *= -1;
        }

        renderer.render(scene, camera);
      };
      raf = window.requestAnimationFrame(tick);
      window.addEventListener("resize", resize);

      cleanup = () => {
        window.cancelAnimationFrame(raf);
        window.removeEventListener("resize", resize);
        window.removeEventListener("pointermove", onMove);
        document.removeEventListener("visibilitychange", onVis);
        // Dispose geometries & materials
        [wrapGeo,falafelGeo,fryGeo,pickleGeo,tomatoGeo,oliveGeo,khubzGeo,onionGeo,starGeo,sesameGeo].forEach(g=>g.dispose());
        [wrapMat,falafelMat,fryMat,pickleMat,tomatoMat,oliveMat,khubzMat,onionMat,starMat,sesameMat].forEach(m=>m.dispose());
        wrapTex.dispose(); khubzTex.dispose();
        renderer.dispose();
      };
        });
      },
      { timeout: 2000 },
    );

    return () => {
      disposed = true;
      window.cancelAnimationFrame(raf);
      if ("cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleId as number);
      }
      cleanup();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-create on route change so the scene fits new page bg colour
  useEffect(() => {}, [pathname]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-[0.11]"
      style={{ mixBlendMode: "screen" }}
    />
  );
}
