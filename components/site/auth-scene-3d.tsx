"use client";

/**
 * AuthScene3D — login/register backdrop.
 * Spinning 3D loyalty medallion with an orbiting ring of ten stamps,
 * ember sparkles and drifting golden dust. Click anywhere for a pulse.
 */

import { useEffect, useRef } from "react";
import type * as THREE_TYPES from "three";

export function AuthScene3D() {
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
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.1;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
        camera.position.set(0, 0, 14);

        scene.add(new THREE.AmbientLight(0xfef7ec, 0.55));
        const key = new THREE.DirectionalLight(0xffe2b8, 2.6);
        key.position.set(4, 6, 7);
        scene.add(key);
        const rim = new THREE.DirectionalLight(0xe33b2e, 1.8);
        rim.position.set(-6, 2, -4);
        scene.add(rim);
        const fill = new THREE.DirectionalLight(0x6b8fd4, 0.8);
        fill.position.set(2, -5, 4);
        scene.add(fill);
        const glow = new THREE.PointLight(0xf3a63f, 2.4, 18, 2);
        glow.position.set(0, 2, 5);
        scene.add(glow);

        const root = new THREE.Group();
        scene.add(root);

        const goldMat = new THREE.MeshStandardMaterial({ color: 0xc9a36b, roughness: 0.32, metalness: 0.82 });
        const goldBrightMat = new THREE.MeshStandardMaterial({
          color: 0xf3c477,
          roughness: 0.24,
          metalness: 0.85,
          emissive: 0x6a3a08,
          emissiveIntensity: 0.45,
        });
        const navyMat = new THREE.MeshStandardMaterial({ color: 0x1a2948, roughness: 0.42, metalness: 0.5 });
        const emberMat = new THREE.MeshStandardMaterial({
          color: 0xe33b2e,
          roughness: 0.36,
          metalness: 0.22,
          emissive: 0x5a110b,
          emissiveIntensity: 0.55,
        });

        const geometries: THREE_TYPES.BufferGeometry[] = [];
        const materials: THREE_TYPES.Material[] = [goldMat, goldBrightMat, navyMat, emberMat];
        const track = <T extends THREE_TYPES.BufferGeometry>(geometry: T) => {
          geometries.push(geometry);
          return geometry;
        };

        // ── Loyalty medallion ─────────────────────────────────────────
        const medal = new THREE.Group();
        root.add(medal);

        const coin = new THREE.Mesh(track(new THREE.CylinderGeometry(1.58, 1.58, 0.24, 64)), goldMat);
        coin.rotation.x = Math.PI / 2;
        medal.add(coin);

        const rimRing = new THREE.Mesh(track(new THREE.TorusGeometry(1.58, 0.13, 16, 80)), goldBrightMat);
        medal.add(rimRing);

        const innerDisc = new THREE.Mesh(track(new THREE.CylinderGeometry(1.3, 1.3, 0.07, 56)), navyMat);
        innerDisc.rotation.x = Math.PI / 2;
        innerDisc.position.z = 0.15;
        medal.add(innerDisc);

        const innerRing = new THREE.Mesh(track(new THREE.TorusGeometry(1.27, 0.04, 10, 72)), goldMat);
        innerRing.position.z = 0.2;
        medal.add(innerRing);

        // Sparkle emblem
        const emblem = new THREE.Group();
        emblem.position.z = 0.26;
        medal.add(emblem);

        const starGeo = track(new THREE.OctahedronGeometry(1, 0));
        const spikeV = new THREE.Mesh(starGeo, goldBrightMat);
        spikeV.scale.set(0.16, 0.72, 0.1);
        emblem.add(spikeV);
        const spikeH = new THREE.Mesh(starGeo, goldBrightMat);
        spikeH.scale.set(0.72, 0.16, 0.1);
        emblem.add(spikeH);
        const spikeD1 = new THREE.Mesh(starGeo, goldMat);
        spikeD1.scale.set(0.13, 0.48, 0.09);
        spikeD1.rotation.z = Math.PI / 4;
        emblem.add(spikeD1);
        const spikeD2 = new THREE.Mesh(starGeo, goldMat);
        spikeD2.scale.set(0.48, 0.13, 0.09);
        spikeD2.rotation.z = Math.PI / 4;
        emblem.add(spikeD2);
        const heart = new THREE.Mesh(track(new THREE.SphereGeometry(0.17, 20, 16)), emberMat);
        heart.position.z = 0.06;
        emblem.add(heart);

        // ── Stamp orbit ring ─────────────────────────────────────────
        const orbit = new THREE.Group();
        orbit.rotation.x = 0.42;
        orbit.rotation.z = -0.2;
        root.add(orbit);

        const stampOrbitRing = new THREE.Mesh(track(new THREE.TorusGeometry(3.0, 0.02, 10, 110)), goldMat);
        stampOrbitRing.rotation.x = Math.PI / 2;
        orbit.add(stampOrbitRing);

        const outerOrbitRing = new THREE.Mesh(track(new THREE.TorusGeometry(3.55, 0.012, 8, 120)), goldBrightMat);
        outerOrbitRing.rotation.x = Math.PI / 2;
        outerOrbitRing.rotation.z = 0.4;
        orbit.add(outerOrbitRing);

        const stampGeo = track(new THREE.CylinderGeometry(0.26, 0.26, 0.09, 28));
        const stampFaceGeo = track(new THREE.CylinderGeometry(0.16, 0.16, 0.02, 24));
        const stampCount = window.innerWidth < 768 ? 6 : 10;
        const stamps: THREE_TYPES.Group[] = [];

        for (let i = 0; i < stampCount; i++) {
          const token = new THREE.Group();
          const body = new THREE.Mesh(stampGeo, i % 2 === 0 ? goldBrightMat : goldMat);
          body.rotation.x = Math.PI / 2;
          token.add(body);
          const face = new THREE.Mesh(stampFaceGeo, i % 3 === 0 ? emberMat : navyMat);
          face.rotation.x = Math.PI / 2;
          face.position.z = 0.055;
          token.add(face);
          orbit.add(token);
          stamps.push(token);
        }

        // Floating ember/gold sparkles outside the stamp ring
        const sparkleGeo = track(new THREE.OctahedronGeometry(0.11, 0));
        const sparkles: { mesh: THREE_TYPES.Mesh; angle: number; radius: number; y: number; bob: number; speed: number }[] = [];
        const sparkleCount = window.innerWidth < 768 ? 5 : 9;
        for (let i = 0; i < sparkleCount; i++) {
          const mesh = new THREE.Mesh(sparkleGeo, i % 3 === 0 ? emberMat : goldBrightMat);
          orbit.add(mesh);
          sparkles.push({
            mesh,
            angle: (i / sparkleCount) * Math.PI * 2,
            radius: 3.55 + (i % 2) * 0.18,
            y: (Math.random() - 0.5) * 1.9,
            bob: Math.random() * Math.PI * 2,
            speed: 0.16 + Math.random() * 0.08,
          });
        }

        // ── Drifting golden dust ─────────────────────────────────────
        const dustCount = window.innerWidth < 768 ? 45 : 100;
        const positions = new Float32Array(dustCount * 3);
        for (let i = 0; i < dustCount; i++) {
          positions[i * 3] = (Math.random() - 0.5) * 26;
          positions[i * 3 + 1] = (Math.random() - 0.5) * 16;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
        }
        const dustGeo = track(new THREE.BufferGeometry());
        dustGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        const dustMat = new THREE.PointsMaterial({
          color: 0xf3a63f,
          size: 0.07,
          transparent: true,
          opacity: 0.5,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          sizeAttenuation: true,
        });
        materials.push(dustMat);
        const dust = new THREE.Points(dustGeo, dustMat);
        scene.add(dust);

        // ── Layout / resize ──────────────────────────────────────────
        const resize = () => {
          const w = window.innerWidth;
          const h = window.innerHeight;
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          if (w < 768) {
            root.position.set(0, 3.6, 0);
            root.scale.setScalar(0.7);
            canvas.style.opacity = "0.34";
          } else if (w < 1024) {
            root.position.set(-4.0, 0, 0);
            root.scale.setScalar(0.86);
            canvas.style.opacity = "0.68";
          } else {
            root.position.set(-4.5, -0.05, 0);
            root.scale.setScalar(0.98);
            canvas.style.opacity = "0.92";
          }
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
          pulse = Math.max(0, pulse - dt * 1.6);

          // Medallion wobble + float + click pulse
          medal.position.y = Math.sin(elapsed * 0.75) * 0.16;
          medal.rotation.y = Math.sin(elapsed * 0.55) * 0.62 + Math.sin(elapsed * 2.6) * pulse * 1.4;
          medal.rotation.x = Math.sin(elapsed * 0.42) * 0.12;
          const medalScale = 1 + Math.sin(elapsed * 1.3) * 0.012 + pulse * 0.09;
          medal.scale.setScalar(medalScale);

          // Stamp ring turns, tokens bob and flip slowly
          orbit.rotation.y += dt * (0.12 + pulse * 0.5);
          const ringScale = 1 + pulse * 0.045;
          stampOrbitRing.scale.set(ringScale, ringScale, 1);
          outerOrbitRing.scale.setScalar(1 + pulse * 0.06 + Math.sin(elapsed * 0.9) * 0.012);
          stamps.forEach((token, i) => {
            const angle = (i / stampCount) * Math.PI * 2;
            token.position.set(Math.cos(angle) * 3.0, Math.sin(elapsed * 0.85 + i * 0.9) * 0.14, Math.sin(angle) * 3.0);
            token.rotation.y = -angle + Math.sin(elapsed * 0.7 + i) * 0.45;
            token.rotation.z = Math.sin(elapsed * 0.6 + i * 0.7) * 0.16;
          });

          for (const s of sparkles) {
            const a = s.angle + elapsed * s.speed;
            s.mesh.position.set(Math.cos(a) * s.radius, s.y + Math.sin(elapsed * 0.9 + s.bob) * 0.18, Math.sin(a) * s.radius);
            s.mesh.rotation.x += dt * 0.9;
            s.mesh.rotation.y += dt * 1.1;
          }

          dust.rotation.y += dt * 0.03;
          dust.position.y = Math.sin(elapsed * 0.22) * 0.3;

          // Pointer parallax
          root.rotation.y += (pointerX * 0.24 - root.rotation.y) * Math.min(1, dt * 2.2);
          root.rotation.x += (pointerY * 0.14 - root.rotation.x) * Math.min(1, dt * 2.2);
          glow.intensity = 2.4 + Math.sin(elapsed * 1.7) * 0.5 + pulse * 2.8;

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
    }, 350);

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
        zIndex: 0,
        opacity: 0.92,
        display: "block",
      }}
    />
  );
}
