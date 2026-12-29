"use client";

import type { CSSProperties, ReactNode } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Cake as IconCake,
  Gift as IconGift,
  MessageCircle as IconChat,
  QrCode as IconQr,
  Star as IconStar,
  Ticket as IconTicket,
  Users as IconUsers,
} from "lucide-react";
import type { SceneId } from "@/lib/experience-story";

/* ── Palette ─────────────────────────────────────────── */
const INK = "#f4ece0";
const LINE = "#efe2cb";
const SAND = "#d8c0a0";
const SOFT = "#b8a488";

/* Per-element animation delay: style={d(0.4)} → --d: 0.4s */
const d = (delay = 0, vars: Record<string, string | number> = {}) =>
  ({ "--d": `${delay}s`, ...vars }) as CSSProperties;

/* ── Shared defs (gradients + glow filters) ──────────── */
export function ExpDefs() {
  return (
    <defs>
      <linearGradient id="exp-beam" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f4ece0" stopOpacity="0.92" />
        <stop offset="0.28" stopColor="#e6cfa8" stopOpacity="0.42" />
        <stop offset="1" stopColor="#a98657" stopOpacity="0" />
      </linearGradient>
      <radialGradient id="exp-floor" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#d8c0a0" stopOpacity="0.5" />
        <stop offset="0.6" stopColor="#a98657" stopOpacity="0.16" />
        <stop offset="1" stopColor="#a98657" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="exp-bulb" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
        <stop offset="0.45" stopColor="#ecd9bb" stopOpacity="0.85" />
        <stop offset="1" stopColor="#b8a488" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="exp-halo" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#d8c0a0" stopOpacity="0.36" />
        <stop offset="1" stopColor="#a98657" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="exp-card" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1a2948" />
        <stop offset="1" stopColor="#101b31" />
      </linearGradient>
      <linearGradient id="exp-ticket" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#22355c" />
        <stop offset="1" stopColor="#132340" />
      </linearGradient>
      <linearGradient id="exp-btn" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f4ece0" />
        <stop offset="1" stopColor="#d8c0a0" />
      </linearGradient>
      <filter id="exp-glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="6" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="exp-glow-sm" x="-100%" y="-100%" width="300%" height="300%">
        <feGaussianBlur stdDeviation="3.5" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="exp-soft" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="16" />
      </filter>
      <filter id="exp-soft-sm" x="-80%" y="-80%" width="260%" height="260%">
        <feGaussianBlur stdDeviation="7" />
      </filter>
    </defs>
  );
}

/* ── Real scannable QR (used in-scene + on the page) ─── */
export function QrCode({ value, size = 200, fg = "#f4ece0" }: { value: string; size?: number; fg?: string }) {
  return <QRCodeSVG value={value} size={size} fgColor={fg} bgColor="transparent" level="M" marginSize={0} />;
}

function QrInSvg({ x, y, size, value }: { x: number; y: number; size: number; value: string }) {
  return (
    <foreignObject x={x} y={y} width={size} height={size}>
      <div style={{ width: size, height: size }}>
        <QRCodeSVG value={value} size={size} fgColor="#f4ece0" bgColor="transparent" level="M" marginSize={0} />
      </div>
    </foreignObject>
  );
}

/* ── Primitives ──────────────────────────────────────── */

function Lamp({
  x,
  top = 110,
  floor = 640,
  spread = 200,
  delay = 0,
}: {
  x: number;
  top?: number;
  floor?: number;
  spread?: number;
  delay?: number;
}) {
  return (
    <g>
      <line x1={x} y1={-30} x2={x} y2={top - 18} stroke={INK} strokeWidth={2.2} opacity={0.7} />
      <polygon
        points={`${x - 30},${top + 6} ${x + 30},${top + 6} ${x + spread},${floor} ${x - spread},${floor}`}
        fill="url(#exp-beam)"
        className="exp-a-beam"
        style={d(delay)}
      />
      <path
        d={`M ${x - 46} ${top + 12} Q ${x - 38} ${top - 6} ${x - 16} ${top - 18} L ${x + 16} ${top - 18} Q ${x + 38} ${top - 6} ${x + 46} ${top + 12} Z`}
        fill="#101c33"
        stroke={INK}
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      <ellipse cx={x} cy={top + 12} rx={22} ry={6} fill="url(#exp-bulb)" />
      <ellipse
        cx={x}
        cy={top + 16}
        rx={68}
        ry={32}
        fill="url(#exp-bulb)"
        opacity={0.5}
        className="exp-a-pulse"
        style={d(delay + 0.25)}
      />
      <ellipse cx={x} cy={floor} rx={spread * 0.78} ry={24} fill="url(#exp-floor)" className="exp-a-beam" style={d(delay + 0.12)} />
    </g>
  );
}

function Person({
  x,
  y = 650,
  scale = 1,
  dim = false,
  className = "exp-a-rise",
  delay = 0,
  children,
}: {
  x: number;
  y?: number;
  scale?: number;
  dim?: boolean;
  className?: string;
  delay?: number;
  children?: ReactNode;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className={className} style={d(delay)}>
        {!dim ? (
          <ellipse cx={0} cy={-96} rx={48} ry={88} fill="#d8c0a0" opacity={0.3} className="exp-a-pulse" style={d(delay + 0.3)} />
        ) : null}
        <g fill={dim ? "#2f4670" : "#ffffff"} opacity={dim ? 0.62 : 1} filter={dim ? undefined : "url(#exp-glow-sm)"}>
          <circle cx={0} cy={-126} r={23} />
          <rect x={-26} y={-97} width={52} height={97} rx={26} />
        </g>
        {children}
      </g>
    </g>
  );
}

function Table({
  x,
  y = 650,
  scale = 1,
  className = "exp-a-rise",
  delay = 0,
  children,
}: {
  x: number;
  y?: number;
  scale?: number;
  className?: string;
  delay?: number;
  children?: ReactNode;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className={className} style={d(delay)}>
        <ellipse cx={0} cy={72} rx={40} ry={9} fill="#0e1a2f" stroke={LINE} strokeWidth={2} />
        <line x1={0} y1={8} x2={0} y2={72} stroke={LINE} strokeWidth={2.2} />
        <ellipse cx={0} cy={0} rx={86} ry={22} fill="#101b31" stroke={LINE} strokeWidth={2.4} />
        <ellipse cx={0} cy={-3} rx={58} ry={12} fill="#132340" stroke={SOFT} strokeWidth={1.4} opacity={0.7} />
      </g>
      {children ? <g transform="translate(0 -14)">{children}</g> : null}
    </g>
  );
}

function Counter({
  x,
  y,
  delay = 0,
  className = "exp-a-rise",
  scale = 1,
}: {
  x: number;
  y: number;
  delay?: number;
  className?: string;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className={className} style={d(delay)}>
        <path
          d="M -122 0 L 122 18 L 122 134 L -122 112 Z"
          fill="#101b31"
          stroke={LINE}
          strokeWidth={2.6}
          strokeLinejoin="round"
          filter="url(#exp-glow)"
        />
        <path d="M -100 24 L 100 40 L 100 108 L -100 92 Z" fill="none" stroke={SAND} strokeOpacity={0.22} strokeWidth={1.4} />
      </g>
    </g>
  );
}

function Card({
  x,
  y,
  w,
  h,
  r = 18,
  delay = 0,
  className = "exp-a-pop",
  children,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number;
  delay?: number;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={className} style={d(delay)}>
        <rect x={0} y={0} width={w} height={h} rx={r} fill="url(#exp-card)" stroke={LINE} strokeWidth={2.6} filter="url(#exp-glow)" />
        <rect x={5} y={5} width={w - 10} height={h - 10} rx={Math.max(4, r - 5)} fill="none" stroke={SAND} strokeOpacity={0.16} strokeWidth={1.2} />
        {children}
      </g>
    </g>
  );
}

function Bubble({
  x,
  y,
  w,
  h,
  r = 20,
  tail = "bl",
  delay = 0,
  className = "exp-a-pop",
  children,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number;
  tail?: "bl" | "br" | "bc" | "none";
  delay?: number;
  className?: string;
  children?: ReactNode;
}) {
  let tailPath: string | null = null;
  if (tail === "bl") tailPath = `M ${x + 30} ${y + h - 3} L ${x + 22} ${y + h + 22} L ${x + 60} ${y + h - 3} Z`;
  if (tail === "br") tailPath = `M ${x + w - 62} ${y + h - 3} L ${x + w - 24} ${y + h + 22} L ${x + w - 30} ${y + h - 3} Z`;
  if (tail === "bc") tailPath = `M ${x + w / 2 - 18} ${y + h - 3} L ${x + w / 2} ${y + h + 20} L ${x + w / 2 + 18} ${y + h - 3} Z`;
  return (
    <g>
      <g className={className} style={d(delay)}>
        {tailPath ? <path d={tailPath} fill="#16264a" stroke={LINE} strokeWidth={2.4} strokeLinejoin="round" /> : null}
        <rect x={x} y={y} width={w} height={h} rx={r} fill="#16264a" fillOpacity={0.96} stroke={LINE} strokeWidth={2.4} filter="url(#exp-glow)" />
        {children}
      </g>
    </g>
  );
}

function Phone({
  x,
  y,
  w = 190,
  h = 360,
  delay = 0,
  className = "exp-a-pop",
  children,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  delay?: number;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={className} style={d(delay)}>
        <rect x={0} y={0} width={w} height={h} rx={30} fill="#101b31" stroke={LINE} strokeWidth={2.8} filter="url(#exp-glow)" />
        <rect x={9} y={9} width={w - 18} height={h - 18} rx={22} fill="#132340" stroke={SAND} strokeOpacity={0.2} strokeWidth={1.2} />
        <rect x={w / 2 - 22} y={16} width={44} height={6} rx={3} fill={LINE} opacity={0.85} />
        {children}
      </g>
    </g>
  );
}

function QrBadge({
  cx,
  cy,
  size = 130,
  value,
  label,
  delay = 0,
  className = "exp-a-pop",
}: {
  cx: number;
  cy: number;
  size?: number;
  value: string;
  label?: string;
  delay?: number;
  className?: string;
}) {
  const w = size + 52;
  const h = size + 52 + (label ? 46 : 0);
  const labelSize = label ? Math.min(18, Math.floor((w - 28) / (label.length * 0.68))) : 0;
  return (
    <g transform={`translate(${cx - w / 2} ${cy - h / 2})`}>
      <g className={className} style={d(delay)}>
        <ellipse cx={w / 2} cy={h / 2} rx={w * 0.72} ry={h * 0.66} fill="url(#exp-halo)" />
        <rect x={0} y={0} width={w} height={h} rx={24} fill="url(#exp-card)" stroke={LINE} strokeWidth={3} filter="url(#exp-glow)" />
        <QrInSvg x={26} y={26} size={size} value={value} />
        {label ? (
          <text x={w / 2} y={h - 17} textAnchor="middle" fontSize={labelSize} fontWeight={700} fill={SAND} letterSpacing="0.04em">
            {label}
          </text>
        ) : null}
      </g>
    </g>
  );
}

function StarPolygon({ r, fill = LINE, opacity = 1 }: { r: number; fill?: string; opacity?: number }) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const ang = ((-90 + i * 36) * Math.PI) / 180;
    const rad = i % 2 === 0 ? r : r * 0.44;
    return `${(Math.cos(ang) * rad).toFixed(1)},${(Math.sin(ang) * rad).toFixed(1)}`;
  }).join(" ");
  return <polygon points={pts} fill={fill} opacity={opacity} />;
}

function Coupon({
  x,
  y,
  w = 330,
  h = 200,
  delay = 0,
  head1 = "10% OFF",
  head2 = "welcome treat",
  days = 7,
  dots = 12,
  filled = 6,
  foot,
  className = "exp-a-pop",
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  delay?: number;
  head1?: string;
  head2?: string;
  days?: number;
  dots?: number;
  filled?: number;
  foot?: string;
  className?: string;
}) {
  const n = 13;
  const path = `M 18 0 L ${w - 18} 0 Q ${w} 0 ${w} 18 L ${w} ${h / 2 - n} A ${n} ${n} 0 0 0 ${w} ${h / 2 + n} L ${w} ${h - 18} Q ${w} ${h} ${w - 18} ${h} L 18 ${h} Q 0 ${h} 0 ${h - 18} L 0 ${h / 2 + n} A ${n} ${n} 0 0 0 0 ${h / 2 - n} L 0 18 Q 0 0 18 0 Z`;
  const footY = dots > 0 ? 180 : h - 60;
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={className} style={d(delay)}>
        <ellipse cx={w / 2} cy={h / 2} rx={w * 0.62} ry={h * 0.72} fill="url(#exp-halo)" />
        <path d={path} fill="url(#exp-ticket)" stroke={LINE} strokeWidth={2.8} strokeLinejoin="round" filter="url(#exp-glow)" />
        <text x={w / 2} y={56} textAnchor="middle" fontSize={36} fontWeight={800} fill="#fbf6ec" letterSpacing="0.05em" className="exp-poster">
          {head1}
        </text>
        <text x={w / 2} y={96} textAnchor="middle" fontSize={30} fill={SAND} className="exp-serif">
          {head2}
        </text>
        <line x1={32} y1={118} x2={w - 32} y2={118} stroke={SAND} strokeOpacity={0.42} strokeWidth={1.6} strokeDasharray="2 7" />
        {dots > 0
          ? Array.from({ length: dots }).map((_, i) => (
              <circle
                key={i}
                cx={46 + i * ((w - 92) / (dots - 1))}
                cy={142}
                r={5}
                fill={i < filled ? "#e6d3b5" : "#2f4670"}
                className={i < filled ? "exp-a-dot" : undefined}
                style={d(delay + 0.55 + i * 0.08)}
              />
            ))
          : null}
        <text x={w / 2} y={footY} textAnchor="middle" fontSize={14} fontWeight={700} fill={SAND} letterSpacing="0.24em">
          {foot ?? `${days} DAYS`}
        </text>
      </g>
    </g>
  );
}

function MiniTicket({
  cx,
  cy,
  w = 156,
  h = 88,
  head = "10% OFF",
  sub = "for a friend",
  delay = 0,
  rotate = 0,
}: {
  cx: number;
  cy: number;
  w?: number;
  h?: number;
  head?: string;
  sub?: string;
  delay?: number;
  rotate?: number;
}) {
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${rotate})`}>
      <g className="exp-a-pop" style={d(delay)}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill="url(#exp-ticket)" stroke={LINE} strokeWidth={2.4} filter="url(#exp-glow)" />
        <circle cx={-w / 2} cy={0} r={8} fill="#0d1729" stroke={LINE} strokeWidth={2} />
        <circle cx={w / 2} cy={0} r={8} fill="#0d1729" stroke={LINE} strokeWidth={2} />
        <text x={0} y={-4} textAnchor="middle" fontSize={24} fontWeight={800} fill="#fbf6ec" letterSpacing="0.04em" className="exp-poster">
          {head}
        </text>
        <text x={0} y={22} textAnchor="middle" fontSize={18} fill={SAND} className="exp-serif">
          {sub}
        </text>
      </g>
    </g>
  );
}

function NodeIcon({
  x,
  y,
  r = 34,
  delay = 0,
  children,
}: {
  x: number;
  y: number;
  r?: number;
  delay?: number;
  children: ReactNode;
}) {
  const s = Math.round(r * 0.86);
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="exp-a-pop" style={d(delay)}>
        <circle r={r} fill="#101b31" stroke={LINE} strokeWidth={2.4} filter="url(#exp-glow)" />
        <g transform={`translate(${-s / 2} ${-s / 2})`}>
          <g color="#f4ece0">{children}</g>
        </g>
      </g>
    </g>
  );
}

function Envelope({ x, y, delay = 0, label }: { x: number; y: number; delay?: number; label?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="exp-a-pop" style={d(delay)}>
        {label ? (
          <g>
            <rect x={-72} y={-106} width={144} height={36} rx={9} fill="#16264a" stroke={LINE} strokeWidth={2} />
            <text x={0} y={-81} textAnchor="middle" fontSize={15} fontWeight={700} fill={SAND} letterSpacing="0.08em">
              {label}
            </text>
          </g>
        ) : null}
        <rect x={-86} y={-58} width={172} height={112} rx={12} fill="url(#exp-card)" stroke={LINE} strokeWidth={2.8} filter="url(#exp-glow)" />
        <path d="M -84 -52 L 0 14 L 84 -52" fill="none" stroke={LINE} strokeWidth={2.4} strokeLinejoin="round" />
        <path d="M -84 48 L -24 -4 M 84 48 L 24 -4" fill="none" stroke={SAND} strokeOpacity={0.4} strokeWidth={1.6} />
      </g>
    </g>
  );
}

function Cake({ x, y, delay = 0 }: { x: number; y: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="exp-a-pop" style={d(delay)}>
        <ellipse cx={0} cy={4} rx={86} ry={18} fill="url(#exp-halo)" />
        <rect x={-64} y={-36} width={128} height={42} rx={10} fill="#16264a" stroke={LINE} strokeWidth={2.6} filter="url(#exp-glow)" />
        <path
          d="M -64 -30 q 10.6 -12 21.3 0 q 10.7 -12 21.4 0 q 10.6 -12 21.3 0 q 10.7 -12 21.4 0 q 10.6 -12 21.3 0 q 10.7 -12 21.3 0"
          fill="none"
          stroke={SAND}
          strokeWidth={2.4}
        />
        <rect x={-48} y={-70} width={96} height={38} rx={10} fill="#16264a" stroke={LINE} strokeWidth={2.6} />
        <path d="M -48 -64 q 12 -11 24 0 q 12 -11 24 0 q 12 -11 24 0 q 12 -11 24 0" fill="none" stroke={SAND} strokeWidth={2.2} />
        <rect x={-3.5} y={-94} width={7} height={24} rx={3} fill={LINE} />
        <g className="exp-a-pulse" style={d(delay + 0.5)}>
          <ellipse cx={0} cy={-104} rx={16} ry={20} fill="#d8c0a0" opacity={0.55} filter="url(#exp-soft-sm)" />
          <ellipse cx={0} cy={-102} rx={6} ry={10} fill="#f9f3e8" filter="url(#exp-glow-sm)" />
        </g>
      </g>
    </g>
  );
}

function Bell({ x, y, delay = 0 }: { x: number; y: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="exp-a-pop" style={d(delay)}>
        <circle r={46} fill="url(#exp-halo)" />
        <path d="M -22 12 C -18 -8 -14 -18 0 -18 C 14 -18 18 -8 22 12 Z" fill="#16264a" stroke={LINE} strokeWidth={2.4} strokeLinejoin="round" filter="url(#exp-glow-sm)" />
        <circle cx={0} cy={18} r={5} fill={LINE} />
        <path d="M -34 -2 C -38 -14 -32 -30 -18 -36 M 34 -2 C 38 -14 32 -30 18 -36" fill="none" stroke={SAND} strokeWidth={2} opacity={0.75} />
      </g>
    </g>
  );
}

function CalendarStrip({ x, y, delay = 0 }: { x: number; y: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: 8 }).map((_, i) => (
        <g key={i} transform={`translate(${i * 62} 0)`}>
          <g className="exp-a-rise" style={d(delay + i * 0.07)}>
            <rect x={0} y={0} width={52} height={52} rx={12} fill="#101b31" stroke={i === 7 ? SAND : "rgba(244, 236, 224, 0.42)"} strokeWidth={i === 7 ? 2.4 : 1.8} />
            {i < 7 ? (
              <text x={26} y={34} textAnchor="middle" fontSize={23} fontWeight={700} fill="#f4ece0">
                {7 - i}
              </text>
            ) : (
              <g transform="translate(26 26)">
                <StarPolygon r={13} fill={SAND} />
              </g>
            )}
          </g>
        </g>
      ))}
    </g>
  );
}

function FormField({
  y,
  label,
  value,
  w,
  delay,
  checkDelay,
}: {
  y: number;
  label: string;
  value: string;
  w: number;
  delay: number;
  checkDelay: number;
}) {
  return (
    <g>
      <text x={28} y={y + 12} fontSize={10} fontWeight={700} fill={SAND} letterSpacing="0.18em">
        {label}
      </text>
      <g className="exp-a-rise" style={d(delay)}>
        <rect x={24} y={y + 20} width={w - 48} height={30} rx={8} fill="#1a2948" stroke="rgba(244, 236, 224, 0.35)" strokeWidth={1.4} />
        <text x={36} y={y + 40} fontSize={14} fontWeight={600} fill="#f4ece0">
          {value}
        </text>
      </g>
      <g className="exp-a-pop" style={d(checkDelay)}>
        <circle cx={w - 42} cy={y + 35} r={9} fill="#a98657" />
        <path d={`M ${w - 46.5} ${y + 35} l 3.5 3.5 l 6.5 -7.5`} fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  );
}

/* ── 21 scenes ───────────────────────────────────────── */

function SceneShop() {
  return (
    <>
      <Lamp x={400} top={96} floor={640} spread={240} delay={0.05} />
      <Person x={420} y={612} delay={0.28} />
      <Counter x={400} y={586} delay={0.46} />
      <text x={740} y={214} textAnchor="middle" fontSize={46} fill={SAND} letterSpacing="0.26em" className="exp-poster exp-a-fade" style={d(0.75)}>
        LAAM
      </text>
      <g className="exp-a-fade" style={d(0.95)}>
        <rect x={698} y={236} width={84} height={30} rx={8} fill="#16264a" stroke={LINE} strokeWidth={2} />
        <text x={740} y={256} textAnchor="middle" fontSize={13} fontWeight={700} fill={LINE} letterSpacing="0.22em">
          OPEN
        </text>
      </g>
      <Person x={800} y={600} scale={0.82} dim delay={0.8} className="exp-a-fade" />
    </>
  );
}

function SceneGuest() {
  return (
    <>
      <Lamp x={300} top={100} floor={640} spread={200} delay={0.02} />
      <Lamp x={700} top={128} floor={640} spread={180} delay={0.4} />
      <Person x={300} y={612} delay={0.2} />
      <Counter x={290} y={586} scale={0.86} delay={0.34} />
      <Person x={700} y={646} scale={0.92} delay={0.8} />
      <Table x={700} y={650} delay={0.5} />
    </>
  );
}

function SceneLeft() {
  return (
    <>
      <Lamp x={300} top={100} floor={640} spread={190} delay={0.02} />
      <Lamp x={690} top={120} floor={640} spread={190} delay={0.2} />
      <Person x={300} y={612} delay={0.15} />
      <Counter x={290} y={586} scale={0.86} delay={0.28} />
      <Table x={690} y={650} delay={0.35} />
      <Person x={700} y={646} scale={0.92} delay={0.85} className="exp-a-away" />
      <ellipse cx={690} cy={630} rx={26} ry={7} fill="none" stroke={LINE} strokeWidth={2} opacity={0.7} className="exp-a-fade" style={d(0.6)} />
    </>
  );
}

function SceneNever() {
  return (
    <>
      <Lamp x={430} top={104} floor={640} spread={230} delay={0.02} />
      <Person x={440} y={612} delay={0.22} />
      <Counter x={430} y={586} delay={0.4} />
      <Person x={790} y={600} scale={0.82} dim className="exp-a-fade" delay={0.7} />
      <Bubble x={572} y={286} w={124} h={60} r={22} tail="bl" delay={0.75}>
        <g fill={LINE}>
          <circle cx={604} cy={316} r={6} className="exp-a-pulse" style={d(0.9)} />
          <circle cx={634} cy={316} r={6} className="exp-a-pulse" style={d(1.15)} />
          <circle cx={664} cy={316} r={6} className="exp-a-pulse" style={d(1.4)} />
        </g>
      </Bubble>
    </>
  );
}

function SceneSame() {
  return (
    <>
      <Lamp x={330} top={110} floor={640} spread={220} delay={0.02} />
      <Person x={330} y={612} delay={0.18} />
      <Counter x={320} y={586} scale={0.9} delay={0.32} />
      <Card x={360} y={56} w={280} h={128} r={16} delay={0.22}>
        <text x={140} y={34} textAnchor="middle" fontSize={14} fontWeight={700} fill={SAND} letterSpacing="0.26em">
          CAME BACK
        </text>
        <text x={140} y={102} textAnchor="middle" fontSize={70} fontWeight={800} fill="#fbf6ec" className="exp-poster">
          0
        </text>
      </Card>
      <Person x={700} y={650} scale={0.94} dim className="exp-a-fade" delay={0.6} />
      <Person x={780} y={650} scale={0.94} dim className="exp-a-fade" delay={0.75} />
      <Person x={860} y={650} scale={0.94} dim className="exp-a-fade" delay={0.9} />
      <Lamp x={780} top={140} floor={650} spread={130} delay={0.7} />
      <Person x={680} y={650} scale={0.94} className="exp-a-pop" delay={2.05} />
    </>
  );
}

function SceneFix() {
  return (
    <>
      <Lamp x={500} top={80} floor={640} spread={260} delay={0.02} />
      <g transform="translate(500 320)">
        <g className="exp-a-pop" style={d(0.15)}>
          <circle r={188} fill="url(#exp-halo)" />
          <circle r={150} fill="none" stroke={LINE} strokeWidth={2.4} strokeDasharray="3 12" className="exp-a-spin" style={d(0, { "--dur": "36s" })} />
          <circle r={122} fill="none" stroke={SAND} strokeOpacity={0.5} strokeWidth={2} />
          <circle r={168} fill="none" stroke={SAND} strokeOpacity={0.22} strokeWidth={1.4} />
          <circle r={104} fill="#101b31" fillOpacity={0.88} stroke={LINE} strokeWidth={2.6} filter="url(#exp-glow)" />
          <text x={0} y={10} textAnchor="middle" fontSize={68} fontWeight={800} fill="#fbf6ec" className="exp-poster">
            28
          </text>
          <text x={0} y={40} textAnchor="middle" fontSize={13} fontWeight={700} fill={SAND} letterSpacing="0.24em">
            NEVER CAME BACK
          </text>
          <g transform="translate(118 -100)">
            <g className="exp-a-pop" style={d(1.85)}>
              <circle r={26} fill="#16264a" stroke={LINE} strokeWidth={2.4} filter="url(#exp-glow)" />
              <g transform="translate(-12 -12)">
                <IconQr size={24} color="#f4ece0" strokeWidth={2} />
              </g>
            </g>
          </g>
        </g>
      </g>
    </>
  );
}

function SceneQr({ qrValue }: { qrValue: string }) {
  return (
    <>
      <Lamp x={520} top={92} floor={640} spread={250} delay={0.02} />
      <g className="exp-a-fade" style={d(0.1)}>
        <rect x={150} y={170} width={96} height={32} rx={8} fill="#16264a" stroke={LINE} strokeWidth={2} />
        <text x={198} y={191} textAnchor="middle" fontSize={13} fontWeight={700} fill={LINE} letterSpacing="0.22em">
          OPEN
        </text>
        <rect x={150} y={206} width={96} height={220} rx={4} fill="#101b31" fillOpacity={0.6} stroke={LINE} strokeOpacity={0.45} strokeWidth={2} />
      </g>
      <Person x={250} y={648} scale={0.94} className="exp-a-left" delay={0.12} />
      <text x={250} y={462} textAnchor="middle" fontSize={15} fontWeight={700} fill={SAND} letterSpacing="0.22em" className="exp-a-fade" style={d(0.55)}>
        EMILY
      </text>
      <Table x={590} y={650} delay={0.4} />
      <QrBadge cx={590} cy={552} size={100} value={qrValue} delay={1.7} />
    </>
  );
}

function SceneScan({ qrValue }: { qrValue: string }) {
  return (
    <>
      <Lamp x={470} top={84} floor={640} spread={280} delay={0.02} />
      <Table x={340} y={650} delay={0.2} />
      <QrBadge cx={340} cy={520} size={116} value={qrValue} label="SCAN · 10% OFF" delay={0.35} />
      <polygon points="598,400 598,520 476,492 476,456" fill={SAND} opacity={0.28} filter="url(#exp-soft-sm)" className="exp-a-fade" style={d(1.45)} />
      <Phone x={592} y={288} w={196} h={372} delay={0.55}>
        <text x={98} y={62} textAnchor="middle" fontSize={15} fontWeight={700} fill={LINE} letterSpacing="0.06em">
          Scan
        </text>
        <rect x={34} y={84} width={128} height={128} rx={16} fill="#0b1424" stroke={SAND} strokeOpacity={0.5} strokeWidth={1.6} />
        <g transform="translate(62 112)">
          <QrCode value={qrValue} size={72} />
        </g>
        <rect x={54} y={244} width={88} height={28} rx={14} fill="url(#exp-btn)" className="exp-a-pop" style={d(1.7)} />
        <text x={98} y={263} textAnchor="middle" fontSize={13} fontWeight={800} fill="#16264a" letterSpacing="0.06em">
          10% OFF
        </text>
        <text x={98} y={302} textAnchor="middle" fontSize={12} fill={SAND} className="exp-serif">
          welcome treat
        </text>
      </Phone>
    </>
  );
}

function SceneDetails() {
  return (
    <>
      <Lamp x={500} top={70} floor={650} spread={280} delay={0.02} />
      <Phone x={388} y={148} w={224} h={452} delay={0.12}>
        <text x={112} y={58} textAnchor="middle" fontSize={15} fontWeight={700} fill="#fbf6ec">
          Get your welcome treat
        </text>
        <line x1={28} y1={72} x2={196} y2={72} stroke={SAND} strokeOpacity={0.35} strokeWidth={1.2} />
        <FormField y={100} label="NAME" value="Emily" w={224} delay={0.45} checkDelay={0.8} />
        <FormField y={164} label="EMAIL" value="emily@mail.com" w={224} delay={0.95} checkDelay={1.3} />
        <FormField y={228} label="PHONE" value="555 0142" w={224} delay={1.45} checkDelay={1.8} />
        <FormField y={292} label="BIRTHDAY" value="May" w={224} delay={1.95} checkDelay={2.3} />
        <g className="exp-a-pop" style={d(2.7)}>
          <rect x={26} y={366} width={172} height={38} rx={19} fill="url(#exp-btn)" />
          <text x={112} y={391} textAnchor="middle" fontSize={15} fontWeight={800} fill="#16264a" letterSpacing="0.06em">
            Claim
          </text>
        </g>
        <text x={112} y={424} textAnchor="middle" fontSize={11} fill={SAND} letterSpacing="0.12em">
          + BIRTHDAY PERK
        </text>
      </Phone>
    </>
  );
}

function SceneText() {
  return (
    <>
      <Lamp x={500} top={70} floor={640} spread={290} delay={0.02} />
      <Phone x={404} y={250} w={192} h={430} delay={0.1} className="exp-a-rise" />
      <Bubble x={278} y={78} w={444} h={112} tail="bl" delay={0.3}>
        <text x={304} y={110} fontSize={12} fontWeight={700} fill={SAND} letterSpacing="0.22em">
          LAAM CLUB
        </text>
        <text x={304} y={140} fontSize={19} fontWeight={600} fill="#f4ece0">
          Your welcome treat is inside —
        </text>
        <text x={304} y={170} fontSize={21} fill={SAND} className="exp-serif">
          code WELCOME10, on us.
        </text>
      </Bubble>
      <Coupon x={322} y={392} w={356} h={210} delay={1.85} filled={6} days={7} />
    </>
  );
}

function SceneReview() {
  return (
    <>
      <Lamp x={500} top={64} floor={660} spread={270} delay={0.02} />
      <Person x={500} y={612} delay={0.18} />
      <Table x={500} y={650} delay={0.28} />
      <Bubble x={286} y={96} w={428} h={98} tail="bc" delay={0.32}>
        <text x={500} y={138} textAnchor="middle" fontSize={24} fontWeight={600} fill="#f4ece0">
          How was your
        </text>
        <text x={500} y={172} textAnchor="middle" fontSize={28} fill={SAND} className="exp-serif">
          experience?
        </text>
      </Bubble>
      <g transform="translate(500 300)">
        <circle r={122} fill="none" stroke={SAND} strokeOpacity={0.35} strokeWidth={1.6} strokeDasharray="4 12" className="exp-a-spin" style={d(1.6, { "--dur": "28s" })} />
        <circle r={92} fill="url(#exp-halo)" />
        {[-2, -1, 0, 1, 2].map((k, i) => (
          <g key={k} transform={`translate(${k * 68} 0)`}>
            <g className="exp-a-star" style={d(1.85 + i * 0.14)}>
              <g filter="url(#exp-glow-sm)">
                <StarPolygon r={27} fill="#fbf6ec" />
              </g>
            </g>
          </g>
        ))}
      </g>
    </>
  );
}

function SceneWeek() {
  return (
    <>
      <Lamp x={500} top={64} floor={620} spread={280} delay={0.02} />
      <CalendarStrip x={236} y={560} delay={0.2} />
      <Envelope x={500} y={292} delay={1.7} label="special offer" />
    </>
  );
}

function SceneBirthday() {
  return (
    <>
      <Lamp x={480} top={80} floor={650} spread={250} delay={0.02} />
      <Person x={760} y={640} scale={0.86} dim className="exp-a-fade" delay={0.5} />
      <Table x={480} y={650} delay={0.22} />
      <Cake x={480} y={588} delay={0.45} />
      <Bell x={720} y={208} delay={1.95} />
    </>
  );
}

function SceneLater() {
  return (
    <>
      <Lamp x={500} top={60} floor={640} spread={290} delay={0.02} />
      <g transform="translate(500 240)">
        <g className="exp-a-pop" style={d(0.12)}>
          <text x={0} y={10} textAnchor="middle" fontSize={148} fontWeight={800} fill="#fbf6ec" className="exp-poster" filter="url(#exp-glow)">
            7
          </text>
          <text x={0} y={50} textAnchor="middle" fontSize={22} fontWeight={700} fill={SAND} letterSpacing="0.34em">
            DAYS
          </text>
        </g>
      </g>
      <Person x={300} y={668} scale={0.82} delay={1.9} />
      <Bubble x={300} y={360} w={470} h={116} tail="bl" delay={1.75}>
        <text x={330} y={404} fontSize={23} fontWeight={600} fill="#f4ece0">
          Emily, we still owe you
        </text>
        <text x={330} y={446} fontSize={27} fill={SAND} className="exp-serif">
          a free welcome treat!
        </text>
      </Bubble>
    </>
  );
}

function SceneReturned() {
  return (
    <>
      <Lamp x={420} top={70} floor={660} spread={260} delay={0.02} />
      <Person x={420} y={612} delay={0.18} />
      <Table x={420} y={650} delay={0.28} />
      <g transform="translate(372 286)">
        <g className="exp-a-pop" style={d(0.42)}>
          <circle r={118} fill="url(#exp-halo)" />
          <circle r={86} fill="#101b31" fillOpacity={0.9} stroke="rgba(244, 236, 224, 0.22)" strokeWidth={3} />
          <circle r={86} fill="none" stroke={SAND} strokeWidth={4.5} strokeLinecap="round" pathLength={100} strokeDasharray="86 100" transform="rotate(-90)" className="exp-a-draw" style={d(0.7)} />
          <circle r={98} fill="none" stroke={LINE} strokeWidth={2.4} />
          <text x={0} y={12} textAnchor="middle" fontSize={56} fontWeight={800} fill="#fbf6ec" className="exp-poster">
            100
          </text>
          <text x={0} y={38} textAnchor="middle" fontSize={13} fontWeight={700} fill={SAND} letterSpacing="0.24em">
            POINTS
          </text>
        </g>
      </g>
      <g transform="translate(680 264)">
        <g className="exp-a-pop" style={d(1.85)}>
          <circle r={58} fill="url(#exp-halo)" />
          <circle r={50} fill="#101b31" stroke={LINE} strokeWidth={2.6} filter="url(#exp-glow)" />
          <g className="exp-a-unlock" style={d(2.25)}>
            <path d="M -13 -6 L -13 -20 A 13 13 0 0 1 13 -20 L 13 -12" fill="none" stroke={LINE} strokeWidth={5} strokeLinecap="round" />
          </g>
          <rect x={-20} y={-6} width={40} height={34} rx={8} fill={LINE} />
          <circle cx={0} cy={9} r={5} fill="#101b31" />
        </g>
        <g className="exp-a-pop" style={d(2.45)}>
          <rect x={-56} y={72} width={112} height={28} rx={14} fill="#16264a" stroke={SAND} strokeWidth={1.8} />
          <text x={0} y={91} textAnchor="middle" fontSize={11} fontWeight={700} fill={SAND} letterSpacing="0.16em">
            NEW REWARD
          </text>
        </g>
      </g>
    </>
  );
}

function SceneFriend() {
  return (
    <>
      <Lamp x={280} top={120} floor={650} spread={170} delay={0.02} />
      <Lamp x={720} top={120} floor={650} spread={170} delay={0.12} />
      <Person x={290} y={650} scale={0.96} delay={0.2} />
      <Person x={720} y={650} scale={0.96} delay={0.32} />
      <text x={720} y={468} textAnchor="middle" fontSize={14} fontWeight={700} fill={SAND} letterSpacing="0.22em" className="exp-a-fade" style={d(0.6)}>
        FRIEND
      </text>
      <g transform="translate(500 420)">
        <g className="exp-a-pop" style={d(0.5)}>
          <text x={0} y={6} textAnchor="middle" fontSize={26} fontWeight={600} fill="#f4ece0">
            share the <tspan className="exp-serif" fill={SAND} fontSize={30}>treat</tspan>
          </text>
        </g>
      </g>
      <MiniTicket cx={432} cy={548} head="10% OFF" sub="for a friend" rotate={-10} delay={1.7} />
      <MiniTicket cx={568} cy={548} head="15% OFF" sub="birthday" rotate={10} delay={1.9} />
    </>
  );
}

function SceneAnother() {
  return (
    <>
      <Lamp x={500} top={64} floor={620} spread={280} delay={0.02} />
      <g transform="translate(500 400)">
        <ellipse rx={262} ry={128} fill="none" stroke={SAND} strokeOpacity={0.42} strokeWidth={2} strokeDasharray="6 10" className="exp-a-spin" style={d(0.3, { "--dur": "40s" })} />
        <ellipse rx={200} ry={92} fill="url(#exp-halo)" />
      </g>
      <Person x={500} y={540} scale={0.92} delay={0.18} />
      <NodeIcon x={256} y={396} r={32} delay={0.55}>
        <IconChat size={28} color="#f4ece0" strokeWidth={2} />
      </NodeIcon>
      <NodeIcon x={744} y={396} r={32} delay={0.7}>
        <IconStar size={26} color="#f4ece0" strokeWidth={2} />
      </NodeIcon>
      <NodeIcon x={344} y={272} r={30} delay={0.85}>
        <IconQr size={26} color="#f4ece0" strokeWidth={2} />
      </NodeIcon>
      <NodeIcon x={656} y={272} r={30} delay={1.0}>
        <IconTicket size={26} color="#f4ece0" strokeWidth={2} />
      </NodeIcon>
      <Person x={704} y={560} scale={0.92} className="exp-a-pop" delay={1.9} />
      <text x={704} y={420} textAnchor="middle" fontSize={14} fontWeight={700} fill={SAND} letterSpacing="0.2em" className="exp-a-fade" style={d(2.1)}>
        NEW
      </text>
    </>
  );
}

function SceneMonday() {
  return (
    <>
      <Lamp x={500} top={64} floor={650} spread={280} delay={0.02} />
      <Card x={292} y={124} w={416} h={258} r={20} delay={0.2}>
        <text x={34} y={46} fontSize={21} fontWeight={700} fill={LINE} letterSpacing="0.22em">
          MONDAY
        </text>
        <text x={382} y={46} textAnchor="end" fontSize={12} fontWeight={600} fill={SAND} letterSpacing="0.14em">
          SALES
        </text>
        {[0, 1, 2].map((row) => (
          <line key={row} x1={34} y1={92 + row * 52} x2={382} y2={92 + row * 52} stroke={SAND} strokeOpacity={0.14} strokeWidth={1.2} />
        ))}
        <path
          d="M 36 214 L 92 210 L 140 216 L 196 202 L 244 206 L 292 178 L 330 136 L 360 86"
          fill="none"
          stroke={SAND}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#exp-glow-sm)"
          pathLength={1}
          className="exp-a-draw"
          style={d(0.65, { "--dur": "1.6s" })}
        />
        <g className="exp-a-pop" style={d(2.05)}>
          <circle cx={360} cy={86} r={7} fill="#fbf6ec" filter="url(#exp-glow-sm)" />
          <path d="M 344 74 L 364 84 L 348 100" fill="none" stroke="#fbf6ec" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Card>
      <Person x={500} y={656} scale={0.78} delay={0.35} />
      <Table x={352} y={668} scale={0.62} delay={0.5} />
      <Table x={648} y={668} scale={0.62} delay={0.6} />
    </>
  );
}

function SceneBroadcast() {
  return (
    <>
      <Lamp x={500} top={60} floor={640} spread={300} delay={0.02} />
      <Phone x={224} y={168} w={204} h={440} delay={0.12}>
        <text x={102} y={66} textAnchor="middle" fontSize={15} fontWeight={700} fill="#fbf6ec">
          New message
        </text>
        <text x={102} y={86} textAnchor="middle" fontSize={11} fill={SAND} letterSpacing="0.1em">
          To: all customers
        </text>
        <rect x={24} y={100} width={156} height={30} rx={15} fill="#1a2948" stroke="rgba(244, 236, 224, 0.35)" strokeWidth={1.4} />
        <text x={40} y={120} fontSize={13} fontWeight={600} fill="#f4ece0">
          Everyone
        </text>
        <rect x={24} y={146} width={156} height={168} rx={14} fill="#1a2948" stroke="rgba(244, 236, 224, 0.22)" strokeWidth={1.2} />
        <text x={38} y={176} fontSize={13} fontWeight={600} fill="#f4ece0">
          Buy one, get one
        </text>
        <text x={38} y={198} fontSize={15} fill={SAND} className="exp-serif">
          free falafel wrap
        </text>
        <text x={38} y={220} fontSize={13} fontWeight={600} fill="#f4ece0">
          today, 3–6 PM
        </text>
        <line x1={38} y1={238} x2={150} y2={238} stroke={SAND} strokeOpacity={0.3} strokeWidth={1.2} />
        <line x1={38} y1={256} x2={124} y2={256} stroke={SAND} strokeOpacity={0.3} strokeWidth={1.2} />
        <g className="exp-a-pop" style={d(1.0)}>
          <rect x={24} y={336} width={156} height={38} rx={19} fill="url(#exp-btn)" />
          <text x={102} y={361} textAnchor="middle" fontSize={15} fontWeight={800} fill="#16264a" letterSpacing="0.06em">
            Send
          </text>
        </g>
      </Phone>
      <Bubble x={492} y={148} w={448} h={200} tail="bl" delay={0.75}>
        <text x={524} y={198} fontSize={27} fontWeight={600} fill="#f4ece0">
          Buy one, get one
        </text>
        <text x={524} y={240} fontSize={33} fill={SAND} className="exp-serif">
          free falafel wrap
        </text>
        <text x={524} y={280} fontSize={25} fontWeight={600} fill="#f4ece0">
          today, 3–6 PM.
        </text>
        <g className="exp-a-pop" style={d(2.05)}>
          <rect x={522} y={300} width={208} height={34} rx={17} fill="url(#exp-btn)" />
          <text x={626} y={323} textAnchor="middle" fontSize={14} fontWeight={800} fill="#16264a" letterSpacing="0.04em">
            Order now ↗
          </text>
        </g>
      </Bubble>
    </>
  );
}

function SceneOrders() {
  const rows = [
    { y: 566, cols: 9, x0: 130 },
    { y: 618, cols: 10, x0: 86 },
    { y: 670, cols: 9, x0: 130 },
  ];
  const chips = [
    { x: 208, y: 148, d: 0.7 },
    { x: 398, y: 108, d: 1.0 },
    { x: 590, y: 156, d: 1.3 },
    { x: 300, y: 226, d: 1.6 },
    { x: 508, y: 244, d: 1.9 },
    { x: 684, y: 104, d: 2.2 },
  ];
  let idx = 0;
  return (
    <>
      <Lamp x={500} top={44} floor={560} spread={340} delay={0.02} />
      {rows.map((row, r) =>
        Array.from({ length: row.cols }).map((_, c) => {
          idx += 1;
          const glow = (r * 5 + c * 3) % 4 === 0;
          const x = row.x0 + c * (rows[r].cols > 9 ? 84 : 92) + (r % 2) * 20;
          return (
            <Person
              key={`${r}-${c}`}
              x={x}
              y={row.y}
              scale={0.38}
              dim={!glow}
              delay={0.12 + idx * 0.035}
              className="exp-a-pop"
            />
          );
        }),
      )}
      {chips.map((chip, i) => (
        <g key={i} transform={`translate(${chip.x} ${chip.y}) rotate(${i % 2 === 0 ? -2 : 2})`}>
          <g className="exp-a-pop" style={d(chip.d)}>
            <rect x={0} y={0} width={120} height={38} rx={10} fill="#16264a" stroke={LINE} strokeWidth={2.2} filter="url(#exp-glow-sm)" />
            <text x={16} y={25} fontSize={13} fontWeight={800} fill="#fbf6ec" letterSpacing="0.14em">
              ORDER
            </text>
            <path d="M 84 19 l 4 4 l 7 -8" fill="none" stroke={SAND} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      ))}
      <Bubble x={386} y={300} w={228} h={62} r={20} tail="bc" delay={0.9}>
        <text x={500} y={338} textAnchor="middle" fontSize={17} fontWeight={600} fill="#f4ece0">
          BUY 1 · GET 1 FREE
        </text>
      </Bubble>
    </>
  );
}

function SceneSystem({ qrValue }: { qrValue: string }) {
  const nodes = [
    { angle: -90, icon: <IconChat size={30} color="#f4ece0" strokeWidth={2} />, delay: 0.95 },
    { angle: -30, icon: <IconStar size={28} color="#f4ece0" strokeWidth={2} />, delay: 1.1 },
    { angle: 30, icon: <IconCake size={28} color="#f4ece0" strokeWidth={2} />, delay: 1.25 },
    { angle: 90, icon: <IconTicket size={28} color="#f4ece0" strokeWidth={2} />, delay: 1.4 },
    { angle: 150, icon: <IconGift size={28} color="#f4ece0" strokeWidth={2} />, delay: 1.55 },
    { angle: 210, icon: <IconUsers size={28} color="#f4ece0" strokeWidth={2} />, delay: 1.7 },
  ];
  const R = 252;
  const cx = 500;
  const cy = 356;
  return (
    <>
      <Lamp x={500} top={44} floor={640} spread={330} delay={0.02} />
      <g transform={`translate(${cx} ${cy})`}>
        <circle r={R} fill="none" stroke={SAND} strokeOpacity={0.28} strokeWidth={1.8} strokeDasharray="5 12" className="exp-a-spin" style={d(0.3, { "--dur": "50s" })} />
        <circle r={R - 46} fill="none" stroke={LINE} strokeOpacity={0.1} strokeWidth={1.4} />
        <circle r={176} fill="url(#exp-halo)" />
        {nodes.map((node, i) => {
          const rad = (node.angle * Math.PI) / 180;
          const nx = Math.cos(rad) * R;
          const ny = Math.sin(rad) * R;
          return (
            <line
              key={i}
              x1={0}
              y1={0}
              x2={nx}
              y2={ny}
              stroke={SAND}
              strokeOpacity={0.35}
              strokeWidth={1.8}
              strokeDasharray="4 8"
              pathLength={1}
              className="exp-a-draw"
              style={d(node.delay - 0.35, { "--dur": "0.9s" })}
            />
          );
        })}
      </g>
      <QrBadge cx={cx} cy={cy} size={136} value={qrValue} label="SCAN TO JOIN" delay={0.2} />
      {nodes.map((node, i) => {
        const rad = (node.angle * Math.PI) / 180;
        return (
          <NodeIcon key={i} x={cx + Math.cos(rad) * R} y={cy + Math.sin(rad) * R} r={38} delay={node.delay}>
            {node.icon}
          </NodeIcon>
        );
      })}
    </>
  );
}

function Pill({ cx, cy, text, delay = 0 }: { cx: number; cy: number; text: string; delay?: number }) {
  const w = Math.max(150, Math.round(text.length * 11.2 + 48));
  return (
    <g transform={`translate(${cx - w / 2} ${cy - 17})`}>
      <g className="exp-a-pop" style={d(delay)}>
        <rect width={w} height={34} rx={17} fill="#16264a" stroke={SAND} strokeWidth={2} filter="url(#exp-glow-sm)" />
        <text x={w / 2} y={23} textAnchor="middle" fontSize={14} fontWeight={700} fill={SAND} letterSpacing="0.18em">
          {text}
        </text>
      </g>
    </g>
  );
}

function SceneStamp({
  filled = 1,
  total = 10,
  chip,
  chipDelay = 1,
  burst = false,
  step = 0.2,
}: {
  filled?: number;
  total?: number;
  chip?: string;
  chipDelay?: number;
  burst?: boolean;
  step?: number;
}) {
  const cols = 5;
  const count = Math.max(1, total);
  const rows = Math.ceil(count / cols);
  const r = rows > 2 ? 30 : 38;
  const gapX = 106;
  const gapY = 2 * r + 38;
  const firstCy = 82 + 26 + r;
  const cardH = firstCy + (rows - 1) * gapY + r + 34;
  const cardY = Math.round(320 - cardH / 2);
  const done = Math.max(0, Math.min(filled, count));
  const stars = [
    [132, 132, 20, 1.6],
    [884, 128, 15, 1.75],
    [114, 430, 14, 1.9],
    [892, 424, 22, 2.05],
    [196, 84, 12, 2.2],
    [816, 78, 13, 2.32],
  ] as const;
  return (
    <>
      <Lamp x={500} top={36} floor={600} spread={330} delay={0.02} />
      <Card x={220} y={cardY} w={560} h={cardH} r={28} delay={0.12}>
        <text x={40} y={54} fontSize={15} fontWeight={700} fill={SAND} letterSpacing="0.24em">
          LAAM CLUB
        </text>
        <text x={520} y={60} textAnchor="end" className="exp-poster">
          <tspan fontSize={36} fontWeight={800} fill="#fbf6ec">
            {done}
          </tspan>
          <tspan fontSize={22} fontWeight={700} fill={SAND} dx={6}>
            / {count}
          </tspan>
        </text>
        <line x1={40} y1={82} x2={520} y2={82} stroke={SAND} strokeOpacity={0.3} strokeWidth={1.4} />
        {Array.from({ length: count }).map((_, i) => {
          const cx = 68 + (i % cols) * gapX;
          const cy = firstCy + Math.floor(i / cols) * gapY;
          return (
            <g key={i} transform={`translate(${cx} ${cy})`}>
              {i < done ? (
                <g className="exp-a-pop" style={d(0.5 + i * step)}>
                  <circle r={r} fill="url(#exp-btn)" stroke={LINE} strokeWidth={2.4} filter="url(#exp-glow-sm)" />
                  <path
                    d={`M ${-r * 0.38} ${r * 0.04} l ${r * 0.28} ${r * 0.28} l ${r * 0.52} ${-r * 0.6}`}
                    fill="none"
                    stroke="#121d36"
                    strokeWidth={Math.max(5, r * 0.17)}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              ) : (
                <circle r={r} fill="#132340" stroke="rgba(244, 236, 224, 0.28)" strokeWidth={2.4} strokeDasharray="7 7" />
              )}
            </g>
          );
        })}
      </Card>
      {burst
        ? stars.map(([x, y, size, dl], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <g className="exp-a-star" style={d(dl)}>
                <g filter="url(#exp-glow-sm)">
                  <StarPolygon r={size} fill="#fbf6ec" />
                </g>
              </g>
            </g>
          ))
        : null}
      {chip ? <Pill cx={500} cy={cardY + cardH + 46} text={chip} delay={chipDelay} /> : null}
    </>
  );
}

function SceneFree() {
  const stars = [
    [232, 208, 18, 0.7],
    [772, 196, 14, 0.85],
    [206, 462, 13, 1.0],
    [798, 452, 20, 1.15],
    [500, 118, 12, 1.3],
  ] as const;
  return (
    <>
      <Lamp x={500} top={56} floor={640} spread={290} delay={0.02} />
      {stars.map(([x, y, size, dl], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <g className="exp-a-star" style={d(dl)}>
            <g filter="url(#exp-glow-sm)">
              <StarPolygon r={size} fill="#fbf6ec" />
            </g>
          </g>
        </g>
      ))}
      <Coupon x={280} y={236} w={440} h={248} delay={0.35} head1="FREE WRAP" head2="on us" dots={0} foot="ON YOUR NEXT VISIT" />
    </>
  );
}

/* ── Intro: LAAM brand + platform promise (site navy & sand) ── */
function SceneIntro() {
  const stars = [
    [292, 128, 15, 0.8],
    [706, 124, 20, 0.95],
    [238, 300, 11, 1.1],
    [762, 312, 13, 1.25],
  ] as const;
  return (
    <>
      <clipPath id="exp-logo-clip">
        <circle cx={500} cy={205} r={127} />
      </clipPath>
      <circle cx={500} cy={205} r={340} fill="url(#exp-halo)" className="exp-a-fade" style={d(0.05)} />
      <g className="exp-a-spin" style={d(0)}>
        <circle cx={500} cy={205} r={151} fill="none" stroke={SAND} strokeOpacity={0.4} strokeWidth={2} strokeDasharray="3 13" strokeLinecap="round" />
      </g>
      {stars.map(([x, y, size, dl], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <g className="exp-a-star" style={d(dl)}>
            <g filter="url(#exp-glow-sm)">
              <StarPolygon r={size} fill="#fbf6ec" />
            </g>
          </g>
        </g>
      ))}
      <g className="exp-a-pop" style={d(0.15)}>
        <circle cx={500} cy={205} r={132} fill="#1a2948" stroke={SAND} strokeWidth={6} filter="url(#exp-glow-sm)" />
        <image
          href="/brand/logo/laam-logo.jpg"
          x={193}
          y={-11}
          width={630}
          height={630}
          preserveAspectRatio="xMidYMid meet"
          clipPath="url(#exp-logo-clip)"
        />
      </g>
      <text x={504} y={478} textAnchor="middle" className="exp-poster exp-a-rise" style={d(0.3)} fontSize={128} fill="#f4ece0" letterSpacing="0.07em">
        LAAM
      </text>
      <text x={504} y={520} textAnchor="middle" className="exp-a-fade" style={d(0.5)} fontSize={24} fontWeight={700} fill={SAND} letterSpacing="0.34em">
        SHAWARMA &amp; FALAFEL
      </text>
      <g className="exp-a-fade" style={d(0.65)}>
        <line x1={430} y1={552} x2={484} y2={552} stroke={SAND} strokeOpacity={0.5} strokeWidth={2} />
        <circle cx={500} cy={552} r={3.5} fill={SAND} />
        <line x1={516} y1={552} x2={570} y2={552} stroke={SAND} strokeOpacity={0.5} strokeWidth={2} />
      </g>
      <text x={500} y={594} textAnchor="middle" className="exp-serif exp-a-fade" style={d(0.75)} fontSize={28} fill="#efe2cb">
        Fresh wraps &amp; falafel, rolled daily.
      </text>
      <Pill cx={304} cy={668} text="ORDER ONLINE" delay={0.95} />
      <Pill cx={520} cy={668} text="EARN STAMPS" delay={1.1} />
      <Pill cx={737} cy={668} text="GET REWARDED" delay={1.25} />
    </>
  );
}

/* ── Switcher ────────────────────────────────────────── */
export function SceneArt({ id, qrValue, stamps = 10 }: { id: SceneId; qrValue: string; stamps?: number }) {
  switch (id) {
    case "intro":
      return <SceneIntro />;
    case "shop":
      return <SceneShop />;
    case "guest":
      return <SceneGuest />;
    case "left":
      return <SceneLeft />;
    case "never":
      return <SceneNever />;
    case "same":
      return <SceneSame />;
    case "fix":
      return <SceneFix />;
    case "qr":
      return <SceneQr qrValue={qrValue} />;
    case "scan":
      return <SceneScan qrValue={qrValue} />;
    case "details":
      return <SceneDetails />;
    case "text":
      return <SceneText />;
    case "review":
      return <SceneReview />;
    case "week":
      return <SceneWeek />;
    case "birthday":
      return <SceneBirthday />;
    case "later":
      return <SceneLater />;
    case "returned":
      return <SceneReturned />;
    case "friend":
      return <SceneFriend />;
    case "another":
      return <SceneAnother />;
    case "monday":
      return <SceneMonday />;
    case "broadcast":
      return <SceneBroadcast />;
    case "orders":
      return <SceneOrders />;
    case "system":
      return <SceneSystem qrValue={qrValue} />;
    case "stamp":
      return <SceneStamp filled={1} total={stamps} chip="+1 STAMP" chipDelay={1.05} />;
    case "stamps":
      return <SceneStamp filled={Math.min(5, stamps)} total={stamps} step={0.2} />;
    case "fullcard":
      return <SceneStamp filled={stamps} total={stamps} step={0.14} burst chip="REWARD UNLOCKED" chipDelay={2.35} />;
    case "free":
      return <SceneFree />;
    default:
      return null;
  }
}

/* ── Home teaser art (static hero frame of the story) ── */
export function TeaserArt({ qrValue, scanLabel = "SCAN to join" }: { qrValue: string; scanLabel?: string }) {
  const labelWidth = Math.max(216, scanLabel.length * 13 + 44);
  return (
    <>
      <ExpDefs />
      <Lamp x={330} top={92} floor={640} spread={230} delay={0.05} />
      <Lamp x={720} top={128} floor={640} spread={180} delay={0.35} />
      <Person x={340} y={610} delay={0.2} />
      <Counter x={330} y={586} scale={0.92} delay={0.36} />
      <Table x={720} y={650} delay={0.3} />
      <Person x={720} y={646} scale={0.9} delay={0.5} />
      <QrBadge cx={720} cy={530} size={118} value={qrValue} delay={0.7} />
      <g transform="translate(500 400)">
        <g className="exp-a-fade" style={d(0.9)}>
          <rect x={-6} y={-30} width={labelWidth} height={56} rx={14} fill="#16264a" fillOpacity={0.9} stroke={LINE} strokeWidth={2.2} filter="url(#exp-glow)" />
          <text x={(labelWidth - 12) / 2} y={6} textAnchor="middle" fontSize={21} fontWeight={700} fill="#f4ece0">
            {scanLabel}
          </text>
        </g>
      </g>
    </>
  );
}
