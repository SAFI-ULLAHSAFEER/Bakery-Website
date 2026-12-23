"use client";

/**
 * BgScene3D — site-wide 3D food rain (LAAM wraps, falafel, gold stars).
 *
 * Runs as a fixed canvas behind page content and above the navy shell
 * background, so tumbling food never covers text, cards or buttons.
 *
 * Key tuning:
 *  - z-index 1   → above shell background, below main/footer (z-10)
 *  - pointer-events: none → never blocks clicks or scrolling
 *  - Slow drift speed so it doesn't distract from reading
 *  - Mouse repels objects (smooth, responsive), click fires a blast
 *  - Fewer objects on mobile, pauses when tab hidden, respects reduced motion
 */

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import type * as THREE_TYPES from "three";
import { ProductScene3D } from "@/components/site/product-scene-3d";

const PRODUCT_DETAIL_PATH = /^\/(en|fr|ar)\/menu\/[^/]+\/?$/;

function makeWrapTexture(THREE: typeof THREE_TYPES) {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#DFB880"; ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = "rgba(130,72,28,0.42)";
  for (let x = 10; x < 256; x += 22) {
    ctx.save(); ctx.translate(x, 64); ctx.rotate(0.28);
    ctx.fillRect(-5, -80, 10, 160); ctx.restore();
  }
  ctx.fillStyle = "#1A2948"; ctx.fillRect(140, 0, 116, 128);
  ctx.fillStyle = "#D8C0A0"; ctx.fillRect(140, 44, 116, 40);
  ctx.fillStyle = "#121D36";
  ctx.font = "900 24px system-ui,sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("LAAM", 198, 64);
  const tex = new (THREE as unknown as { CanvasTexture: new (c: HTMLCanvasElement) => THREE_TYPES.Texture }).CanvasTexture(c);
  tex.colorSpace = (THREE as unknown as { SRGBColorSpace: string }).SRGBColorSpace as unknown as THREE_TYPES.ColorSpace;
  return tex;
}

export function BgScene3D() {
  const ref = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  const isProductPage = PRODUCT_DETAIL_PATH.test(pathname ?? "");

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (isProductPage) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let disposed = false;
    let raf = 0;
    let cleanup = () => {};

    // Delay load so Three.js doesn't compete with LCP paint
    const timer = window.setTimeout(() => {
      import("three").then((THREE) => {
        if (disposed) return;

        /* ── Renderer ── */
        const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setClearColor(0x000000, 0);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;

        /* ── Scene / Camera ── */
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
        camera.position.set(0, 0, 11);

        /* ── Lights — same as footer rain ── */
        scene.add(new THREE.AmbientLight(0xfef7ec, 0.9));
        const key = new THREE.DirectionalLight(0xfff1dc, 1.9);
        key.position.set(4, 6, 5); scene.add(key);
        const rim = new THREE.DirectionalLight(0xd8c0a0, 1.2);
        rim.position.set(-5, 3, -3); scene.add(rim);
        const fill = new THREE.DirectionalLight(0x6b8fd4, 0.4);
        fill.position.set(0, -4, 3); scene.add(fill);

        /* ── Geometries + materials ── */
        const wrapTex = makeWrapTexture(THREE);
        const wrapGeo = new THREE.CylinderGeometry(0.42, 0.42, 1.55, 20);
        const wrapMat = new THREE.MeshStandardMaterial({ map: wrapTex, roughness: 0.65 });

        const falafelGeo = new THREE.DodecahedronGeometry(0.38, 1);
        const falafelMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.92, metalness: 0.04 });

        const starGeo = new THREE.OctahedronGeometry(0.28, 0);
        const starMat = new THREE.MeshStandardMaterial({ color: 0xd8c0a0, roughness: 0.3, metalness: 0.55 });

        /* ── View bounds (updated on resize, keeps rain inside any aspect) ── */
        let halfW = 8;
        let halfH = 4.2;

        const resize = () => {
          const w = window.innerWidth, h = window.innerHeight;
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          halfH = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
          halfW = halfH * camera.aspect;
        };
        resize();

        /* ── Object pool — exact same ratio as footer rain ── */
        type Body = { mesh: THREE_TYPES.Object3D; vx: number; vy: number; rx: number; ry: number };
        const bodies: Body[] = [];
        const rng = Math.random.bind(Math);
        const rngS = () => rng() - 0.5;

        const count = window.innerWidth < 768 ? 10 : 22;

        for (let i = 0; i < count; i++) {
          let mesh: THREE_TYPES.Object3D;
          if (i % 3 === 0) {
            mesh = new THREE.Mesh(wrapGeo, wrapMat);
            mesh.rotation.z = Math.PI / 2;
          } else if (i % 3 === 1) {
            mesh = new THREE.Mesh(falafelGeo, falafelMat);
            (mesh as THREE_TYPES.Mesh).scale.set(1.08, 0.86, 1.02);
          } else {
            mesh = new THREE.Mesh(starGeo, starMat);
          }
          if (window.innerWidth < 768) mesh.scale.multiplyScalar(0.78);

          mesh.position.set(rngS() * 2 * halfW, rngS() * 2 * halfH, (rng() - 0.5) * 3.5);
          mesh.rotation.set(rng() * Math.PI * 2, rng() * Math.PI * 2, rng() * Math.PI * 2);
          scene.add(mesh);
          bodies.push({
            mesh,
            vx: rngS() * 0.014,
            vy: -(0.018 + rng() * 0.028), // slow gentle fall
            rx: rngS() * 0.018,
            ry: rngS() * 0.022,
          });
        }

        /* ── Visibility pause ── */
        let paused = document.hidden;
        const onVis = () => { paused = document.hidden; };
        document.addEventListener("visibilitychange", onVis);

        /* ── Mouse repel ── */
        const onMove = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          // Convert screen coords to scene coords
          const nx = (e.clientX / window.innerWidth - 0.5) * 2 * halfW;
          const ny = (0.5 - e.clientY / window.innerHeight) * 2 * halfH;
          for (const b of bodies) {
            const dx = b.mesh.position.x - nx;
            const dy = b.mesh.position.y - ny;
            const dist = Math.hypot(dx, dy);
            if (dist < 3.5 && dist > 0.01) {
              const f = (1 - dist / 3.5) * 0.06;
              b.vx += (dx / dist) * f;
              b.vy += (dy / dist) * f * 0.5;
            }
          }
        };

        /* ── Click blast (same as footer) ── */
        const onBlast = (e: PointerEvent) => {
          const nx = (e.clientX / window.innerWidth - 0.5) * 2 * halfW;
          const ny = (0.5 - e.clientY / window.innerHeight) * 2 * halfH;
          for (const b of bodies) {
            const dx = b.mesh.position.x - nx;
            const dy = b.mesh.position.y - ny;
            const dist = Math.hypot(dx, dy) || 1;
            const f = Math.max(0, (5 - dist) / 5) * 0.28;
            b.vx += (dx / dist) * f;
            b.vy = Math.abs(b.vy) + f;
            b.rx += rngS() * 0.1;
            b.ry += rngS() * 0.1;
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

            // Terminal velocity + gentle deceleration
            b.vy = Math.max(-0.055, b.vy - 0.001);
            b.vx *= 0.988;
            b.rx *= 0.999;
            b.ry *= 0.999;

            // Wrap vertically
            if (b.mesh.position.y < -halfH - 1.2) {
              b.mesh.position.y = halfH + 1.2;
              b.mesh.position.x = rngS() * 2 * halfW;
              b.vy = -(0.018 + rng() * 0.024);
            }
            // Wrap horizontally
            const edgeX = halfW * 1.15;
            if (b.mesh.position.x < -edgeX) b.mesh.position.x = edgeX;
            if (b.mesh.position.x > edgeX)  b.mesh.position.x = -edgeX;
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
          [wrapGeo, falafelGeo, starGeo].forEach((g) => g.dispose());
          [wrapMat, falafelMat, starMat].forEach((m) => m.dispose());
          wrapTex.dispose();
          renderer.dispose();
        };
      });
    }, 800); // 800ms delay — after LCP

    return () => {
      disposed = true;
      window.clearTimeout(timer);
      window.cancelAnimationFrame(raf);
      cleanup();
    };
  }, [pathname, isProductPage]);

  if (isProductPage) return <ProductScene3D />;

  return (
    <canvas
      ref={ref}
      aria-hidden
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        pointerEvents: "none",
        zIndex: 1,
        opacity: 0.85,
        display: "block",
      }}
    />
  );
}
