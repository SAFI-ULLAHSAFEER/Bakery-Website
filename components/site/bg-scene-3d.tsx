"use client";

/**
 * BgScene3D — full-site persistent 3D floating food animation
 *
 * Renders a fixed full-viewport Three.js canvas behind all page content.
 * Matches the footer "YALLA!" rain style: prominent, visible, interactive.
 *
 * Objects: shawarma wraps, falafel balls, gold stars, khubz discs,
 *          pickle spears, fry sticks, olive spheres, onion rings
 *
 * Behaviours:
 *  - Objects drift/tumble continuously across the screen
 *  - Mouse pointer blasts nearby objects away (like footer)
 *  - Clicking anywhere creates a shockwave that scatters everything
 *  - Objects wrap at viewport edges (seamless loop)
 *  - Pauses when tab is hidden
 *  - Respects prefers-reduced-motion
 *  - Max 1.5× DPR, low-power GPU preference
 */

"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import type * as THREE_TYPES from "three";

const ITEM_COUNT = 28;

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

    const idleCb =
      "requestIdleCallback" in window
        ? window.requestIdleCallback
        : (cb: () => void) => window.setTimeout(cb, 400);

    const idleId = (
      idleCb as (cb: () => void, opts?: { timeout: number }) => number
    )(
      () => {
        import("three").then((THREE) => {
          if (disposed) return;

          /* ── Renderer ── */
          const renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: false,
            powerPreference: "low-power",
          });
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
          renderer.setClearColor(0x000000, 0);
          renderer.toneMapping = THREE.ACESFilmicToneMapping;
          renderer.toneMappingExposure = 1.1;

          /* ── Scene / Camera ── */
          const scene = new THREE.Scene();
          const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
          camera.position.set(0, 0, 14);

          /* ── Lights ── */
          scene.add(new THREE.AmbientLight(0xfff4e8, 1.4));
          const key = new THREE.DirectionalLight(0xfff1d8, 2.2);
          key.position.set(5, 8, 7);
          scene.add(key);
          const rim = new THREE.DirectionalLight(0xd8c0a0, 1.4);
          rim.position.set(-6, 2, -4);
          scene.add(rim);
          const fill = new THREE.DirectionalLight(0x8ab4f8, 0.5);
          fill.position.set(0, -4, 3);
          scene.add(fill);

          /* ── Textures ── */
          // Wrap texture (branded LAAM cylinder)
          const wrapCanvas = document.createElement("canvas");
          wrapCanvas.width = 256; wrapCanvas.height = 128;
          const wctx = wrapCanvas.getContext("2d")!;
          wctx.fillStyle = "#DFB880";
          wctx.fillRect(0, 0, 256, 128);
          wctx.fillStyle = "rgba(130,72,28,0.42)";
          for (let x = 10; x < 256; x += 22) {
            wctx.save(); wctx.translate(x, 64); wctx.rotate(0.28);
            wctx.fillRect(-5, -80, 10, 160); wctx.restore();
          }
          wctx.fillStyle = "#1A2948"; wctx.fillRect(148, 0, 108, 128);
          wctx.fillStyle = "#D8C0A0"; wctx.fillRect(148, 44, 108, 40);
          wctx.fillStyle = "#121D36";
          wctx.font = "900 22px system-ui,sans-serif";
          wctx.textAlign = "center"; wctx.textBaseline = "middle";
          wctx.fillText("LAAM", 202, 64);
          const wrapTex = new THREE.CanvasTexture(wrapCanvas);
          wrapTex.colorSpace = THREE.SRGBColorSpace;

          // Khubz flatbread texture
          const khubzCanvas = document.createElement("canvas");
          khubzCanvas.width = 128; khubzCanvas.height = 128;
          const kctx = khubzCanvas.getContext("2d")!;
          kctx.fillStyle = "#E8C07A"; kctx.fillRect(0, 0, 128, 128);
          for (let i = 0; i < 32; i++) {
            kctx.fillStyle = i % 3 === 0
              ? "rgba(160,88,32,0.32)"
              : "rgba(255,236,196,0.28)";
            kctx.beginPath();
            kctx.ellipse(
              Math.random() * 128, Math.random() * 128,
              4 + Math.random() * 16, 3 + Math.random() * 10,
              Math.random() * Math.PI, 0, Math.PI * 2,
            );
            kctx.fill();
          }
          const khubzTex = new THREE.CanvasTexture(khubzCanvas);
          khubzTex.colorSpace = THREE.SRGBColorSpace;

          /* ── Geometries & Materials ── */
          const wrapGeo   = new THREE.CylinderGeometry(0.52, 0.52, 1.8, 24);
          const wrapMat   = new THREE.MeshStandardMaterial({ map: wrapTex, roughness: 0.6 });

          const falafelGeo = new THREE.DodecahedronGeometry(0.42, 1);
          const falafelMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.88, metalness: 0.05 });

          const starGeo   = new THREE.OctahedronGeometry(0.32, 0);
          const starMat   = new THREE.MeshStandardMaterial({ color: 0xd8c0a0, roughness: 0.22, metalness: 0.72 });

          const khubzGeo  = new THREE.CylinderGeometry(0.65, 0.65, 0.12, 24);
          const khubzMat  = new THREE.MeshStandardMaterial({ map: khubzTex, roughness: 0.8 });

          const pickleGeo = new THREE.CapsuleGeometry(0.13, 0.52, 8, 16);
          const pickleMat = new THREE.MeshStandardMaterial({ color: 0x5c8032, roughness: 0.42, metalness: 0.06 });

          const fryGeo    = new THREE.BoxGeometry(0.13, 0.85, 0.13);
          const fryMat    = new THREE.MeshStandardMaterial({ color: 0xedb84f, roughness: 0.48, metalness: 0.05 });

          const oliveGeo  = new THREE.SphereGeometry(0.22, 16, 12);
          const oliveMat  = new THREE.MeshStandardMaterial({ color: 0x4b5c2a, roughness: 0.2, metalness: 0.16 });

          const onionGeo  = new THREE.TorusGeometry(0.34, 0.08, 12, 24);
          const onionMat  = new THREE.MeshStandardMaterial({ color: 0xb788b5, roughness: 0.3, metalness: 0.06 });

          /* ── Item pool definition ── */
          type Pair = [THREE_TYPES.BufferGeometry, THREE_TYPES.Material, number?];
          const PAIRS: Pair[] = [
            [wrapGeo,    wrapMat,    1.0],
            [wrapGeo,    wrapMat,    1.0],
            [wrapGeo,    wrapMat,    1.0],
            [falafelGeo, falafelMat, 0.95],
            [falafelGeo, falafelMat, 0.95],
            [falafelGeo, falafelMat, 0.88],
            [starGeo,    starMat,    0.72],
            [starGeo,    starMat,    0.72],
            [starGeo,    starMat,    0.65],
            [khubzGeo,   khubzMat,   0.90],
            [khubzGeo,   khubzMat,   0.82],
            [pickleGeo,  pickleMat,  0.78],
            [pickleGeo,  pickleMat,  0.78],
            [fryGeo,     fryMat,     0.75],
            [fryGeo,     fryMat,     0.75],
            [fryGeo,     fryMat,     0.68],
            [oliveGeo,   oliveMat,   0.80],
            [oliveGeo,   oliveMat,   0.75],
            [onionGeo,   onionMat,   0.82],
            [onionGeo,   onionMat,   0.78],
          ];

          type Body = {
            mesh: THREE_TYPES.Object3D;
            vx: number; vy: number;
            rx: number; ry: number; rz: number;
          };

          const rng  = () => Math.random();
          const rngS = () => rng() - 0.5;
          const W = 26, H = 18, D = 10;

          const bodies: Body[] = [];
          for (let i = 0; i < ITEM_COUNT; i++) {
            const pair = PAIRS[i % PAIRS.length];
            const mesh = new THREE.Mesh(pair[0], pair[1]);

            // Wraps lie on their side
            if (pair[0] === wrapGeo) mesh.rotation.z = Math.PI / 2;
            // Falafel squished
            if (pair[0] === falafelGeo) mesh.scale.set(1.08, 0.88, 1.02);
            // Olive elongated
            if (pair[0] === oliveGeo) mesh.scale.set(1, 1.35, 1);

            mesh.position.set(rngS() * W, rng() * H - H / 2, rngS() * D - 2);
            mesh.rotation.set(rng() * Math.PI * 2, rng() * Math.PI * 2, rng() * Math.PI * 2);

            scene.add(mesh);
            bodies.push({
              mesh,
              vx: rngS() * 0.018,
              vy: -(0.025 + rng() * 0.038),
              rx: rngS() * 0.018,
              ry: rngS() * 0.022,
              rz: rngS() * 0.014,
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

          /* ── Mouse repel / blast ── */
          let mx = 0, my = 0;
          const REPEL = 3.8;

          const screenToWorld = (sx: number, sy: number) => {
            const nx = (sx / window.innerWidth - 0.5) * 2;
            const ny = -(sy / window.innerHeight - 0.5) * 2;
            return {
              x: nx * (W / 2) * (camera.aspect),
              y: ny * (H / 2),
            };
          };

          const onMove = (e: PointerEvent) => {
            if (e.pointerType !== "mouse") return;
            mx = e.clientX; my = e.clientY;
            const wp = screenToWorld(mx, my);
            for (const b of bodies) {
              const dx = b.mesh.position.x - wp.x;
              const dy = b.mesh.position.y - wp.y;
              const dist = Math.hypot(dx, dy);
              if (dist < REPEL && dist > 0.01) {
                const force = (1 - dist / REPEL) * 0.08;
                b.vx += (dx / dist) * force;
                b.vy += (dy / dist) * force * 0.6;
              }
            }
          };

          const onBlast = (e: PointerEvent) => {
            const wp = screenToWorld(e.clientX, e.clientY);
            for (const b of bodies) {
              const dx = b.mesh.position.x - wp.x;
              const dy = b.mesh.position.y - wp.y;
              const dist = Math.hypot(dx, dy) || 1;
              const force = Math.max(0, (8 - dist) / 8) * 0.35;
              b.vx += (dx / dist) * force;
              b.vy += (dy / dist) * force;
              b.rx += rngS() * 0.12;
              b.ry += rngS() * 0.12;
            }
          };

          /* ── Render loop ── */
          const tick = () => {
            raf = window.requestAnimationFrame(tick);
            if (paused) return;

            for (const b of bodies) {
              b.mesh.position.x += b.vx;
              b.mesh.position.y += b.vy;
              b.mesh.rotation.x += b.rx;
              b.mesh.rotation.y += b.ry;
              b.mesh.rotation.z += b.rz;

              // Gravity drift back to natural speed
              b.vy = Math.max(-0.08, b.vy - 0.0008);
              b.vx *= 0.994;
              b.rx *= 0.998;
              b.ry *= 0.998;

              // Wrap vertically — pop back to top when off bottom
              if (b.mesh.position.y < -H / 2 - 2) {
                b.mesh.position.y = H / 2 + 1;
                b.mesh.position.x = rngS() * W;
                b.vy = -(0.025 + rng() * 0.032);
              }
              // Wrap horizontally
              if (b.mesh.position.x < -W / 2 - 2) b.mesh.position.x = W / 2 + 2;
              if (b.mesh.position.x > W / 2 + 2)  b.mesh.position.x = -W / 2 - 2;
            }

            renderer.render(scene, camera);
          };

          window.addEventListener("resize", resize);
          window.addEventListener("pointermove", onMove, { passive: true });
          window.addEventListener("pointerdown", onBlast);
          raf = window.requestAnimationFrame(tick);

          cleanup = () => {
            window.cancelAnimationFrame(raf);
            window.removeEventListener("resize", resize);
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerdown", onBlast);
            document.removeEventListener("visibilitychange", onVis);
            [wrapGeo, falafelGeo, starGeo, khubzGeo, pickleGeo, fryGeo, oliveGeo, onionGeo]
              .forEach((g) => g.dispose());
            [wrapMat, falafelMat, starMat, khubzMat, pickleMat, fryMat, oliveMat, onionMat]
              .forEach((m) => m.dispose());
            wrapTex.dispose();
            khubzTex.dispose();
            renderer.dispose();
          };
        });
      },
      { timeout: 1200 },
    );

    return () => {
      disposed = true;
      window.cancelAnimationFrame(raf);
      if ("cancelIdleCallback" in window) window.cancelIdleCallback(idleId as number);
      cleanup();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[1] h-full w-full"
      style={{ opacity: 0.82 }}
    />
  );
}
