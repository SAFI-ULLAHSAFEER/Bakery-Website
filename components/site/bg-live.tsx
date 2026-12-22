"use client";

/**
 * BgLive — full-page live background animation layer
 *
 * Runs a persistent canvas across the whole document:
 *   1. Animated gradient orbs (soft glowing blobs that float and breathe)
 *   2. Animated noise grain texture that shifts
 *   3. Floating geometric rings / outlines (floating geometric vibe)
 *   4. Scroll-driven ambient color shift
 *   5. Subtle vignette that pulses
 *
 * Uses requestAnimationFrame + scroll position, no libraries needed.
 */

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

type Orb = {
  x: number;      // 0-1 relative to viewport width
  y: number;      // 0-1 relative to viewport height
  vx: number;
  vy: number;
  size: number;   // 0-1 relative to viewport
  hue: number;    // base hue
  alpha: number;
  alphaDir: number;
  phase: number;
};

type Ring = {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  rotation: number;
  rotSpeed: number;
  sides: number;
};

export function BgLive() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let raf = 0;
    let visible = true;
    let scrollRatio = 0;
    let time = 0;

    // ── Orbs ────────────────────────────────────────────────────────────
    const ORBS: Orb[] = [
      { x: 0.18, y: 0.22, vx: 0.0003, vy: 0.0004, size: 0.65, hue: 215, alpha: 0.13, alphaDir: 1, phase: 0 },
      { x: 0.82, y: 0.15, vx: -0.0004, vy: 0.0003, size: 0.5, hue: 38, alpha: 0.1, alphaDir: -1, phase: 1.2 },
      { x: 0.5, y: 0.7, vx: 0.0002, vy: -0.0005, size: 0.72, hue: 220, alpha: 0.11, alphaDir: 1, phase: 2.4 },
      { x: 0.08, y: 0.85, vx: 0.0005, vy: -0.0002, size: 0.42, hue: 30, alpha: 0.09, alphaDir: -1, phase: 0.8 },
      { x: 0.9, y: 0.6, vx: -0.0003, vy: -0.0004, size: 0.55, hue: 210, alpha: 0.12, alphaDir: 1, phase: 3.6 },
    ];

    // ── Geometric rings ─────────────────────────────────────────────────
    const makeRings = (w: number, h: number): Ring[] => [
      { x: w * 0.1, y: h * 0.18, r: 80, vx: 0.15, vy: 0.1, alpha: 0.07, rotation: 0, rotSpeed: 0.004, sides: 6 },
      { x: w * 0.88, y: h * 0.08, r: 55, vx: -0.12, vy: 0.15, alpha: 0.055, rotation: 0.5, rotSpeed: -0.006, sides: 4 },
      { x: w * 0.72, y: h * 0.55, r: 95, vx: -0.08, vy: -0.12, alpha: 0.065, rotation: 1.2, rotSpeed: 0.003, sides: 8 },
      { x: w * 0.3, y: h * 0.78, r: 65, vx: 0.1, vy: -0.14, alpha: 0.06, rotation: 2, rotSpeed: -0.005, sides: 6 },
      { x: w * 0.55, y: h * 0.3, r: 45, vx: 0.14, vy: 0.08, alpha: 0.05, rotation: 0.9, rotSpeed: 0.007, sides: 3 },
    ];

    let rings: Ring[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      rings = makeRings(canvas.width, canvas.height);
    };
    resize();

    const drawPolygon = (x: number, y: number, r: number, sides: number, rotation: number) => {
      ctx.beginPath();
      for (let i = 0; i <= sides; i++) {
        const angle = (i / sides) * Math.PI * 2 + rotation;
        const px = x + Math.cos(angle) * r;
        const py = y + Math.sin(angle) * r;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    const onScroll = () => {
      scrollRatio = window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight);
    };

    const onVisibility = () => {
      visible = document.visibilityState === "visible";
      if (visible) raf = requestAnimationFrame(loop);
    };

    const loop = () => {
      if (!visible) return;

      const W = canvas.width;
      const H = canvas.height;
      time += 0.008;

      ctx.clearRect(0, 0, W, H);

      // ── Draw orbs ──
      ORBS.forEach((orb) => {
        orb.x += orb.vx;
        orb.y += orb.vy;
        // Bounce off edges
        if (orb.x < 0.05 || orb.x > 0.95) orb.vx *= -1;
        if (orb.y < 0.05 || orb.y > 0.95) orb.vy *= -1;

        // Breathe alpha
        orb.alpha += orb.alphaDir * 0.0006;
        if (orb.alpha > 0.16 || orb.alpha < 0.055) orb.alphaDir *= -1;

        const cx = orb.x * W;
        const cy = orb.y * H;
        const radius = Math.min(W, H) * orb.size * (0.85 + Math.sin(time + orb.phase) * 0.12);

        // Hue shifts slightly with scroll
        const hue = orb.hue + scrollRatio * 15;
        const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        gradient.addColorStop(0, `hsla(${hue}, 45%, 65%, ${orb.alpha * 1.4})`);
        gradient.addColorStop(0.4, `hsla(${hue}, 40%, 55%, ${orb.alpha * 0.8})`);
        gradient.addColorStop(1, `hsla(${hue}, 35%, 45%, 0)`);

        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
      });

      // ── Draw geometric rings ──
      rings.forEach((ring) => {
        ring.x += ring.vx;
        ring.y += ring.vy;
        ring.rotation += ring.rotSpeed;

        // Bounce
        if (ring.x < -120 || ring.x > W + 120) ring.vx *= -1;
        if (ring.y < -120 || ring.y > H + 120) ring.vy *= -1;

        // Alpha pulse
        const a = ring.alpha * (0.7 + Math.sin(time * 1.3 + ring.rotation) * 0.3);

        drawPolygon(ring.x, ring.y, ring.r, ring.sides, ring.rotation);
        ctx.strokeStyle = `rgba(216,192,160,${a})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        // Inner smaller ring
        drawPolygon(ring.x, ring.y, ring.r * 0.6, ring.sides, ring.rotation + Math.PI / ring.sides);
        ctx.strokeStyle = `rgba(216,192,160,${a * 0.5})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      });

      // ── Animated diagonal scan line ──
      const scanX = ((time * 60) % (W + H)) - H;
      const gradient2 = ctx.createLinearGradient(scanX, 0, scanX + 120, H);
      gradient2.addColorStop(0, "rgba(216,192,160,0)");
      gradient2.addColorStop(0.5, "rgba(216,192,160,0.025)");
      gradient2.addColorStop(1, "rgba(216,192,160,0)");
      ctx.fillStyle = gradient2;
      ctx.fillRect(scanX, 0, 120, H);

      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [pathname]);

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
        mixBlendMode: "screen",
        opacity: 0.7,
      }}
    />
  );
}
