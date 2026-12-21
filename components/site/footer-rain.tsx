"use client";

import { useEffect, useRef } from "react";

type Drop = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  size: number;
  kind: "wrap" | "falafel" | "star" | "leaf" | "crumb";
  color: string;
  accent: string;
};

const PALETTE = [
  { kind: "wrap" as const, color: "#E6C799", accent: "#C68B4C" },
  { kind: "falafel" as const, color: "#7D5836", accent: "#5A8B5E" },
  { kind: "star" as const, color: "#D8C0A0", accent: "#F4ECE0" },
  { kind: "leaf" as const, color: "#6F8A61", accent: "#A3BA90" },
  { kind: "crumb" as const, color: "#F4ECE0", accent: "#D8C0A0" },
];

export function FooterRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const host = canvas.parentElement ?? canvas;

    let raf = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let visible = true;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let hasPointer = false;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawn = (randomY = false): Drop => {
      const pick = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      const base =
        pick.kind === "wrap"
          ? 28 + Math.random() * 14
          : pick.kind === "falafel"
            ? 16 + Math.random() * 10
            : 12 + Math.random() * 9;
      return {
        x: Math.random() * (width || 1200),
        y: randomY ? Math.random() * (height || 600) : -60 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 0.45,
        vy: 0.72 + Math.random() * 1.1,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.024,
        size: base,
        kind: pick.kind,
        color: pick.color,
        accent: pick.accent,
      };
    };

    resize();
    const count = Math.min(26, Math.max(14, Math.floor(width / 58)));
    const drops: Drop[] = Array.from({ length: count }, () => spawn(true));

    const drawWrap = (s: number, color: string, accent: string) => {
      ctx.fillStyle = color;
      ctx.strokeStyle = "#121D36";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-s, -s * 0.46, s * 2, s * 0.92, s * 0.46);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      for (const offset of [-0.45, -0.05, 0.35]) {
        ctx.beginPath();
        ctx.moveTo(s * offset, -s * 0.24);
        ctx.lineTo(s * (offset + 0.14), s * 0.24);
        ctx.stroke();
      }
      ctx.fillStyle = "#1A2948";
      ctx.fillRect(s * 0.18, -s * 0.47, s * 0.44, s * 0.94);
      ctx.fillStyle = "#D8C0A0";
      ctx.fillRect(s * 0.18, -s * 0.1, s * 0.44, s * 0.2);
    };

    const drawFalafel = (s: number, color: string, accent: string) => {
      ctx.fillStyle = color;
      ctx.strokeStyle = "#121D36";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, s, s * 0.84, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(-s * 0.28, -s * 0.15, s * 0.16, 0, Math.PI * 2);
      ctx.arc(s * 0.22, s * 0.18, s * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#D8C0A0";
      ctx.beginPath();
      ctx.arc(s * 0.14, -s * 0.28, s * 0.08, 0, Math.PI * 2);
      ctx.arc(-s * 0.1, s * 0.28, s * 0.07, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawStar = (s: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4;
        const r = i % 2 === 0 ? s : s * 0.42;
        const px = Math.cos(angle) * r;
        const py = Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    };

    const drawLeaf = (s: number, color: string, accent: string) => {
      ctx.fillStyle = color;
      ctx.strokeStyle = "#121D36";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-s, 0);
      ctx.quadraticCurveTo(0, -s * 0.85, s, 0);
      ctx.quadraticCurveTo(0, s * 0.85, -s, 0);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = accent;
      ctx.beginPath();
      ctx.moveTo(-s * 0.65, 0);
      ctx.lineTo(s * 0.65, 0);
      ctx.stroke();
    };

    const burstAt = (cx: number, cy: number) => {
      for (const d of drops) {
        const dx = d.x - cx;
        const dy = d.y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist < 185) {
          const force = (1 - dist / 185) * 9.5;
          const ang = Math.atan2(dy || -1, dx || 0.2);
          d.vx = Math.max(-12, Math.min(12, d.vx + Math.cos(ang) * force));
          d.vy = Math.max(-11, Math.min(d.vy, 0) + Math.sin(ang) * force - 3.6);
          d.vrot += (Math.random() - 0.5) * 0.24;
        }
      }
    };

    const repelAt = (cx: number, cy: number, mvx: number, mvy: number) => {
      const radius = 128;
      for (const d of drops) {
        const dx = d.x - cx;
        const dy = d.y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist < radius && dist > 0.001) {
          const strength = (1 - dist / radius) * 2.2;
          const nx = dx / dist;
          const ny = dy / dist;
          d.vx = Math.max(-11, Math.min(11, d.vx + nx * strength + mvx * 0.14));
          d.vy = Math.max(-9, Math.min(6, d.vy + ny * strength + mvy * 0.1 - 0.35));
          d.vrot = Math.max(-0.22, Math.min(0.22, d.vrot + (nx * 0.03 - ny * 0.015)));
        }
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      burstAt(e.clientX - rect.left, e.clientY - rect.top);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!visible) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (hasPointer) {
        const mvx = Math.max(-24, Math.min(24, x - lastPointerX));
        const mvy = Math.max(-24, Math.min(24, y - lastPointerY));
        repelAt(x, y, mvx, mvy);
      } else {
        hasPointer = true;
      }
      lastPointerX = x;
      lastPointerY = y;
    };

    const onPointerLeave = () => {
      hasPointer = false;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.01 },
    );
    observer.observe(canvas);

    const tick = () => {
      if (visible) {
        ctx.clearRect(0, 0, width, height);
        for (const d of drops) {
          d.x += d.vx;
          d.y += d.vy;
          d.vy = Math.min(3.1, d.vy + 0.022);
          d.vx *= 0.985;
          d.vrot *= 0.992;
          if (Math.abs(d.vrot) < 0.008) {
            d.vrot = d.vrot < 0 ? -0.008 : 0.008;
          }
          d.rot += d.vrot;

          if (d.y > height + 70) {
            const fresh = spawn(false);
            Object.assign(d, fresh);
          }
          if (d.x < -70) d.x = width + 50;
          if (d.x > width + 70) d.x = -50;

          ctx.save();
          ctx.globalAlpha = d.kind === "crumb" ? 0.5 : 0.85;
          ctx.translate(d.x, d.y);
          ctx.rotate(d.rot);
          if (d.kind === "wrap") drawWrap(d.size, d.color, d.accent);
          else if (d.kind === "falafel") drawFalafel(d.size, d.color, d.accent);
          else if (d.kind === "star") drawStar(d.size, d.color);
          else if (d.kind === "leaf") drawLeaf(d.size, d.color, d.accent);
          else {
            ctx.fillStyle = d.color;
            ctx.beginPath();
            ctx.arc(0, 0, d.size * 0.35, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }
      raf = window.requestAnimationFrame(tick);
    };

    host.addEventListener("pointerdown", onPointerDown);
    host.addEventListener("pointermove", onPointerMove, { passive: true });
    host.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("resize", resize);
    raf = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(raf);
      observer.disconnect();
      host.removeEventListener("pointerdown", onPointerDown);
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="laam-rain-canvas" />;
}
