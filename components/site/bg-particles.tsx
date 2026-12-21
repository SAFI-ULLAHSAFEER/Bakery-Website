"use client";

/**
 * BgParticles — full-page animated background particle canvas
 *
 * Renders a persistent canvas behind all page content:
 *   - Floating particle dots that drift and pulse
 *   - Connecting lines between nearby particles (constellation style)
 *   - Mouse-reactive: particles are attracted to cursor proximity
 *   - Section-aware: color shifts as user scrolls through sections
 *   - Performance: only animates when tab is visible, pauses on mobile
 */

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const PARTICLE_COUNT = 55;
const CONNECT_DIST = 160;
const SPEED = 0.38;

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  alphaDir: number;
  pulseOffset: number;
};

export function BgParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Skip on very slow devices (< 4 cores)
    if (typeof navigator !== "undefined" && (navigator as Navigator & { hardwareConcurrency?: number }).hardwareConcurrency != null && ((navigator as Navigator & { hardwareConcurrency?: number }).hardwareConcurrency ?? 4) < 4) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let raf = 0;
    let visible = true;
    let mx = -9999;
    let my = -9999;
    // scroll-driven color theme
    let themeAlpha = 0; // 0 = navy palette, 1 = cream palette
    let targetTheme = 0;

    // Build particles
    const W = () => canvas.width;
    const H = () => canvas.height;
    const particles: Particle[] = [];

    const spawn = (): Particle => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * SPEED,
      vy: (Math.random() - 0.5) * SPEED,
      r: 1.2 + Math.random() * 2.4,
      alpha: 0.08 + Math.random() * 0.28,
      alphaDir: Math.random() > 0.5 ? 1 : -1,
      pulseOffset: Math.random() * Math.PI * 2,
    });

    for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(spawn());

    // Sizing
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = document.body.scrollHeight;
    };
    resize();
    // reinit positions after resize
    particles.forEach((p) => {
      p.x = Math.random() * canvas.width;
      p.y = Math.random() * canvas.height;
    });

    // Scroll tracking for theme
    const onScroll = () => {
      const ratio = window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight);
      // Cream sections at story (~20%) and good food (~60%)
      const inCream = (ratio > 0.15 && ratio < 0.3) || (ratio > 0.5 && ratio < 0.68);
      targetTheme = inCream ? 1 : 0;
    };

    const onMouseMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY + window.scrollY;
    };

    const onVisibility = () => {
      visible = document.visibilityState === "visible";
      if (visible) raf = requestAnimationFrame(loop);
    };

    let time = 0;
    const loop = () => {
      if (!visible) return;

      // Smooth theme
      themeAlpha += (targetTheme - themeAlpha) * 0.025;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Color interpolation
      const navyR = 216, navyG = 192, navyB = 160; // laam-sand in navy context
      const creamR = 26, creamG = 41, creamB = 72;  // navy in cream context
      const r = Math.round(navyR + (creamR - navyR) * themeAlpha);
      const g = Math.round(navyG + (creamG - navyG) * themeAlpha);
      const b = Math.round(navyB + (creamB - navyB) * themeAlpha);

      time += 0.012;

      particles.forEach((p, i) => {
        // Pulse alpha
        p.alpha += p.alphaDir * 0.004;
        if (p.alpha > 0.38 || p.alpha < 0.04) p.alphaDir *= -1;

        // Mouse attract (gentle)
        const screenY = my - window.scrollY;
        const dx = mx - p.x;
        const dyScreen = screenY - (p.y - window.scrollY);
        const dist = Math.hypot(dx, dyScreen);
        if (dist < 220 && dist > 1) {
          p.vx += (dx / dist) * 0.006;
          p.vy += (dyScreen / dist) * 0.006;
        }

        // Speed cap
        const spd = Math.hypot(p.vx, p.vy);
        if (spd > SPEED * 2.5) {
          p.vx = (p.vx / spd) * SPEED * 2.5;
          p.vy = (p.vy / spd) * SPEED * 2.5;
        }

        // Drift toward natural speed
        p.vx += (((Math.random() - 0.5) * SPEED) - p.vx) * 0.008;
        p.vy += (((Math.random() - 0.5) * SPEED) - p.vy) * 0.008;

        p.x += p.vx;
        p.y += p.vy;

        // Wrap bounds
        if (p.x < -20) p.x = canvas.width + 20;
        if (p.x > canvas.width + 20) p.x = -20;
        if (p.y < -20) p.y = canvas.height + 20;
        if (p.y > canvas.height + 20) p.y = -20;

        // Draw particle with pulse
        const pulse = p.r + Math.sin(time * 1.4 + p.pulseOffset) * 0.6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, pulse, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r},${g},${b},${p.alpha})`;
        ctx.fill();

        // Connect lines to nearby particles
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx2 = p.x - q.x;
          const dy2 = p.y - q.y;
          const d2 = Math.hypot(dx2, dy2);
          if (d2 < CONNECT_DIST) {
            const lineAlpha = (1 - d2 / CONNECT_DIST) * 0.09 * (1 - themeAlpha * 0.4);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${r},${g},${b},${lineAlpha})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      });

      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onMouseMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMouseMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [pathname]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0"
      style={{ width: "100vw", height: "100vh", position: "fixed" }}
    />
  );
}
