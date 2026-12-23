"use client";

/**
 * ProductScene3D — product-detail-only WebGL backdrop.
 * A slowly turning shawarma spit inside floating gold rings with orbiting
 * spice orbs and drifting golden dust. Replaces the site-wide food rain on
 * /menu/[slug] pages.
 */

import { useEffect, useRef } from "react";
import type * as THREE_TYPES from "three";

export function ProductScene3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let disposed = false;
    let raf = 0;
    let cleanup = () => {};

    const timer = window.setTimeout(() => {
      import("three").then((THREE) => {
        if (disposed) return;

        const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setClearColor(0x000000, 0);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
        camera.position.set(0, 0, 14);

        scene.add(new THREE.AmbientLight(0xfef7ec, 0.65));
        const key = new THREE.DirectionalLight(0xffe2b8, 2.4);
        key.position.set(5, 6, 7);
        scene.add(key);
        const rim = new THREE.DirectionalLight(0xe33b2e, 1.5);
        rim.position.set(-6, 2, -4);
        scene.add(rim);
        const fill = new THREE.DirectionalLight(0x6b8fd4, 0.7);
        fill.position.set(2, -5, 4);
        scene.add(fill);
        const goldPoint = new THREE.PointLight(0xf3a63f, 2.2, 16, 2);
        goldPoint.position.set(0, 3, 4);
        scene.add(goldPoint);

        const root = new THREE.Group();
        scene.add(root);

        const goldMat = new THREE.MeshStandardMaterial({ color: 0xd8c0a0, roughness: 0.25, metalness: 0.8 });
        const goldGlowMat = new THREE.MeshStandardMaterial({
          color: 0xf3a63f,
          roughness: 0.35,
          metalness: 0.55,
          emissive: 0x7a3a0a,
          emissiveIntensity: 0.55,
        });
        const chickenMat = new THREE.MeshStandardMaterial({ color: 0xc97b2a, roughness: 0.55, metalness: 0.18 });
        const chickenDarkMat = new THREE.MeshStandardMaterial({ color: 0x9c5418, roughness: 0.68, metalness: 0.12 });
        const spiceMat = new THREE.MeshStandardMaterial({
          color: 0xe33b2e,
          roughness: 0.45,
          metalness: 0.15,
          emissive: 0x4a0d08,
          emissiveIntensity: 0.4,
        });

        const geometries: THREE_TYPES.BufferGeometry[] = [];
        const materials: THREE_TYPES.Material[] = [goldMat, goldGlowMat, chickenMat, chickenDarkMat, spiceMat];
        const track = <T extends THREE_TYPES.BufferGeometry>(geometry: T) => {
          geometries.push(geometry);
          return geometry;
        };

        // ── Shawarma spit ────────────────────────────────────────────
        const spit = new THREE.Group();
        root.add(spit);

        const skewer = new THREE.Mesh(track(new THREE.CylinderGeometry(0.06, 0.06, 4.7, 10)), goldMat);
        spit.add(skewer);

        const topCap = new THREE.Mesh(track(new THREE.ConeGeometry(0.56, 0.75, 26)), chickenMat);
        topCap.position.y = 1.12;
        spit.add(topCap);

        const meatMid = new THREE.Mesh(track(new THREE.CylinderGeometry(0.56, 0.94, 1.65, 28, 2)), chickenMat);
        meatMid.position.y = -0.05;
        spit.add(meatMid);

        const meatLow = new THREE.Mesh(track(new THREE.CylinderGeometry(0.94, 0.72, 0.62, 28)), chickenDarkMat);
        meatLow.position.y = -1.16;
        spit.add(meatLow);

        const bottomCap = new THREE.Mesh(track(new THREE.ConeGeometry(0.72, 0.5, 26)), chickenDarkMat);
        bottomCap.position.y = -1.72;
        bottomCap.rotation.x = Math.PI;
        spit.add(bottomCap);

        // Gold rings around the spit
        const ringDefs = [
          { y: 0.95, radius: 0.74, tube: 0.035 },
          { y: 0.25, radius: 1.02, tube: 0.045 },
          { y: -0.48, radius: 1.08, tube: 0.04 },
          { y: -1.22, radius: 0.82, tube: 0.035 },
        ];
        const rings: THREE_TYPES.Mesh[] = [];
        ringDefs.forEach((def, index) => {
          const ring = new THREE.Mesh(
            track(new THREE.TorusGeometry(def.radius, def.tube, 12, 56)),
            index === 1 ? goldGlowMat : goldMat,
          );
          ring.rotation.x = Math.PI / 2;
          ring.position.y = def.y;
          spit.add(ring);
          rings.push(ring);
        });

        // ── Tilted orbit system ──────────────────────────────────────
        const orbit = new THREE.Group();
        orbit.rotation.x = 0.32;
        orbit.rotation.z = -0.18;
        root.add(orbit);

        const bigOrbitRing = new THREE.Mesh(track(new THREE.TorusGeometry(2.28, 0.028, 10, 96)), goldGlowMat);
        bigOrbitRing.rotation.x = Math.PI / 2;
        orbit.add(bigOrbitRing);

        const outerOrbitRing = new THREE.Mesh(track(new THREE.TorusGeometry(3.05, 0.016, 8, 110)), goldMat);
        outerOrbitRing.rotation.x = Math.PI / 2;
        outerOrbitRing.rotation.z = 0.35;
        orbit.add(outerOrbitRing);

        type Orbiter = { mesh: THREE_TYPES.Object3D; radius: number; speed: number; phase: number; y: number; bob: number };
        const orbiters: Orbiter[] = [];
        const orbiterCount = window.innerWidth < 768 ? 9 : 15;

        for (let i = 0; i < orbiterCount; i++) {
          let mesh: THREE_TYPES.Object3D;
          const kind = i % 3;
          if (kind === 0) {
            mesh = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.15, 0)), goldGlowMat);
          } else if (kind === 1) {
            mesh = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.17, 0)), chickenMat);
          } else {
            mesh = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 14, 12)), spiceMat);
          }
          orbit.add(mesh);
          orbiters.push({
            mesh,
            radius: 2.28 + (i % 2 === 0 ? (Math.random() - 0.5) * 0.25 : 0.75 + Math.random() * 0.2),
            speed: (0.12 + Math.random() * 0.2) * (i % 2 === 0 ? 1 : -0.7),
            phase: (i / orbiterCount) * Math.PI * 2 + Math.random() * 0.6,
            y: (Math.random() - 0.5) * 1.55,
            bob: Math.random() * Math.PI * 2,
          });
        }

        // ── Drifting golden dust ─────────────────────────────────────
        const dustCount = window.innerWidth < 768 ? 70 : 150;
        const positions = new Float32Array(dustCount * 3);
        for (let i = 0; i < dustCount; i++) {
          positions[i * 3] = (Math.random() - 0.5) * 24;
          positions[i * 3 + 1] = (Math.random() - 0.5) * 15;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
        }
        const dustGeo = track(new THREE.BufferGeometry());
        dustGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        const dustMat = new THREE.PointsMaterial({
          color: 0xf3a63f,
          size: 0.075,
          transparent: true,
          opacity: 0.55,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          sizeAttenuation: true,
        });
        materials.push(dustMat);
        const dust = new THREE.Points(dustGeo, dustMat);
        scene.add(dust);

        // ── Layout / resize ──────────────────────────────────────────
        let compact = window.innerWidth < 768;
        const resize = () => {
          const w = window.innerWidth;
          const h = window.innerHeight;
          compact = w < 768;
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          root.position.set(compact ? 0 : 2.7, compact ? -0.4 : -0.1, 0);
          root.scale.setScalar(compact ? 0.72 : 1);
          canvas.style.opacity = compact ? "0.42" : "0.62";
        };
        resize();

        // ── Interaction ──────────────────────────────────────────────
        let pointerX = 0;
        let pointerY = 0;
        let pulse = 0;
        const onMove = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
          pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
        };
        const onDown = () => {
          pulse = 1;
        };

        let paused = document.hidden;
        const onVis = () => {
          paused = document.hidden;
        };
        document.addEventListener("visibilitychange", onVis);
        window.addEventListener("resize", resize);
        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("pointerdown", onDown);

        let last = performance.now();
        let elapsed = 0;

        const tick = () => {
          raf = window.requestAnimationFrame(tick);
          if (paused) {
            last = performance.now();
            return;
          }
          const now = performance.now();
          const dt = Math.min(0.05, (now - last) / 1000);
          last = now;
          elapsed += dt;

          // Spit: slow turn + gentle float
          spit.rotation.y += dt * 0.42;
          spit.position.y = Math.sin(elapsed * 0.7) * 0.14;

          // Rings breathe at slightly different rates
          rings.forEach((ring, index) => {
            const s = 1 + Math.sin(elapsed * 1.15 + index * 1.3) * 0.025 + pulse * 0.05;
            ring.scale.set(s, s, 1);
          });

          // Orbits
          orbit.rotation.y += dt * 0.16;
          for (const o of orbiters) {
            const angle = o.phase + elapsed * o.speed;
            o.mesh.position.set(
              Math.cos(angle) * o.radius,
              o.y + Math.sin(elapsed * 0.9 + o.bob) * 0.16,
              Math.sin(angle) * o.radius,
            );
            o.mesh.rotation.x += dt * 0.7;
            o.mesh.rotation.y += dt * 0.9;
          }

          // Dust drift
          dust.rotation.y += dt * 0.035;
          dust.position.y = Math.sin(elapsed * 0.25) * 0.35;

          // Mouse parallax + click pulse decay
          root.rotation.y += (pointerX * 0.22 - root.rotation.y) * Math.min(1, dt * 2.4);
          root.rotation.x += (pointerY * 0.14 - root.rotation.x) * Math.min(1, dt * 2.4);
          pulse = Math.max(0, pulse - dt * 1.8);
          goldPoint.intensity = 2.2 + Math.sin(elapsed * 1.8) * 0.5 + pulse * 2.5;

          renderer.render(scene, camera);
        };
        raf = window.requestAnimationFrame(tick);

        cleanup = () => {
          window.cancelAnimationFrame(raf);
          window.removeEventListener("resize", resize);
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerdown", onDown);
          document.removeEventListener("visibilitychange", onVis);
          geometries.forEach((g) => g.dispose());
          materials.forEach((m) => m.dispose());
          renderer.dispose();
        };
      });
    }, 450);

    return () => {
      disposed = true;
      window.clearTimeout(timer);
      window.cancelAnimationFrame(raf);
      cleanup();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        pointerEvents: "none",
        zIndex: 1,
        opacity: 0.62,
        display: "block",
      }}
    />
  );
}
