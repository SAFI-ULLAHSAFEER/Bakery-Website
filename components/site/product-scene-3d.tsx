"use client";

/**
 * ProductScene3D — product-detail-only ambient backdrop.
 * A slowly turning shawarma spit over a glowing broiler with flickering flames,
 * rising smoke and drifting embers, framed by orbit rings.
 */

import type { CSSProperties } from "react";

const EMBERS = [
  { x: 232, y: 580, size: 5, dur: 7, delay: 0, dx: -34 },
  { x: 262, y: 592, size: 4, dur: 9, delay: 1.4, dx: 24 },
  { x: 292, y: 576, size: 6, dur: 8, delay: 0.6, dx: -18 },
  { x: 330, y: 590, size: 4, dur: 10, delay: 2.2, dx: 32 },
  { x: 362, y: 578, size: 5, dur: 7.5, delay: 3, dx: -26 },
  { x: 286, y: 600, size: 3, dur: 11, delay: 4.1, dx: 18 },
  { x: 316, y: 596, size: 4, dur: 8.6, delay: 5, dx: -28 },
  { x: 346, y: 598, size: 3, dur: 9.8, delay: 1.9, dx: 22 },
  { x: 250, y: 600, size: 4, dur: 12, delay: 3.7, dx: 14 },
  { x: 398, y: 584, size: 3, dur: 10.5, delay: 5.8, dx: -16 },
] as const;

const BARS = [218, 250, 282, 358, 390, 422] as const;

export function ProductScene3D() {
  return (
    <div className="product-bg" aria-hidden>
      <div className="product-bg-glow" />
      <div className="product-bg-vignette" />

      <svg
        className="product-grill"
        viewBox="-30 0 700 760"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <radialGradient id="psHalo" cx="50%" cy="46%" r="52%">
            <stop offset="0%" stopColor="#f6a640" stopOpacity="0.34" />
            <stop offset="45%" stopColor="#d6a23a" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#0b1526" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="psMeat" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f7b96a" />
            <stop offset="38%" stopColor="#d98536" />
            <stop offset="72%" stopColor="#a3531f" />
            <stop offset="100%" stopColor="#5f2b12" />
          </linearGradient>
          <linearGradient id="psMeatTop" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f2ad5c" />
            <stop offset="55%" stopColor="#c4712b" />
            <stop offset="100%" stopColor="#743616" />
          </linearGradient>
          <linearGradient id="psSweep" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#fff6dc" stopOpacity="0" />
            <stop offset="50%" stopColor="#fff6dc" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#fff6dc" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="psGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff0c8" />
            <stop offset="50%" stopColor="#d6a23a" />
            <stop offset="100%" stopColor="#8a6321" />
          </linearGradient>
          <linearGradient id="psFlame" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#b91c1c" stopOpacity="0.15" />
            <stop offset="35%" stopColor="#f97316" stopOpacity="0.85" />
            <stop offset="75%" stopColor="#fbbf24" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#fff7d6" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="psBar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7c2d12" />
            <stop offset="45%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#7c2d12" />
          </linearGradient>
          <radialGradient id="psFireGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffb347" stopOpacity="0.75" />
            <stop offset="55%" stopColor="#f97316" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
          </radialGradient>
          <clipPath id="psMeatClip">
            <path d="M320 112C278 124 266 158 272 198c4 30 20 52 48 60 28-8 44-30 48-60 6-40-6-74-48-86Z" />
            <path d="M320 246c-72 8-96 52-94 122 2 62 18 114 42 160 20 38 34 54 52 60 18-6 32-22 52-60 24-46 40-98 42-160 2-70-22-114-94-122Z" />
          </clipPath>
        </defs>

        <ellipse cx="320" cy="352" rx="330" ry="350" fill="url(#psHalo)" />

        {/* Big rotating compass rings — wrap the spit from top to bottom */}
        <g className="ps-ring">
          <circle cx="320" cy="352" r="318" stroke="url(#psGold)" strokeWidth="2" strokeDasharray="3 18" strokeLinecap="round" opacity="0.75" />
          <circle cx="320" cy="352" r="318" stroke="#f7d58b" strokeWidth="1" strokeDasharray="150 320" opacity="0.55" />
        </g>
        <g className="ps-ring-rev">
          <circle cx="320" cy="352" r="346" stroke="#d6a23a" strokeWidth="1" strokeDasharray="1 24" opacity="0.45" />
          <circle cx="320" cy="6" r="4" fill="#f7d58b" opacity="0.9" />
          <circle cx="666" cy="352" r="3" fill="#f7d58b" opacity="0.7" />
          <circle cx="-26" cy="352" r="3" fill="#f7d58b" opacity="0.7" />
        </g>

        {/* Broiler cabinet */}
        <rect x="186" y="104" width="268" height="520" rx="30" fill="#120e0b" fillOpacity="0.72" stroke="#d6a23a" strokeOpacity="0.28" strokeWidth="2" />
        <rect x="196" y="114" width="248" height="500" rx="24" fill="#1c130d" fillOpacity="0.65" />
        <g className="ps-bars">
          {BARS.map((x, i) => (
            <rect
              key={x}
              className="ps-bar"
              x={x}
              y="140"
              width="10"
              height="440"
              rx="5"
              fill="url(#psBar)"
              style={{ animationDelay: `${i * 0.28}s` } as CSSProperties}
            />
          ))}
        </g>
        <rect x="186" y="104" width="268" height="520" rx="30" stroke="url(#psGold)" strokeOpacity="0.35" strokeWidth="1.5" />

        {/* Fire bed inside the grill, behind the spit */}
        <ellipse className="ps-fire-glow" cx="320" cy="566" rx="168" ry="62" fill="url(#psFireGlow)" />
        <g className="ps-flames" transform="translate(-12 -52)">
          <path className="ps-flame ps-flame-a" d="M236 642c-6-34 10-58 22-78 4 22 18 30 16 54 10-10 12-26 10-40 22 24 24 46 14 66Z" fill="url(#psFlame)" />
          <path className="ps-flame ps-flame-b" d="M286 650c-8-42 16-62 28-90 10 26 26 42 22 68 12-8 14-22 14-36 18 26 18 44 8 58Z" fill="url(#psFlame)" />
          <path className="ps-flame ps-flame-c" d="M344 646c-10-36 12-58 26-84 6 22 22 34 18 56 12-12 12-24 10-38 20 22 22 46 12 66Z" fill="url(#psFlame)" />
          <path className="ps-flame ps-flame-d" d="M398 642c-6-28 10-46 20-64 4 18 16 26 14 44 8-8 10-20 8-32 20 20 22 38 14 52Z" fill="url(#psFlame)" />
        </g>

        {/* Rotating shawarma spit */}
        <g className="ps-spit">
          <rect x="315" y="46" width="10" height="86" rx="4" fill="url(#psGold)" />
          <ellipse cx="320" cy="46" rx="18" ry="7" fill="#e8c27a" />
          <rect x="316" y="560" width="8" height="74" rx="4" fill="url(#psGold)" opacity="0.85" />

          {/* top meat cap */}
          <path d="M320 112C278 124 266 158 272 198c4 30 20 52 48 60 28-8 44-30 48-60 6-40-6-74-48-86Z" fill="url(#psMeatTop)" />
          {/* main meat body */}
          <path d="M320 246c-72 8-96 52-94 122 2 62 18 114 42 160 20 38 34 54 52 60 18-6 32-22 52-60 24-46 40-98 42-160 2-70-22-114-94-122Z" fill="url(#psMeat)" />

          {/* charred ridges + rotation sheen clipped to meat */}
          <g clipPath="url(#psMeatClip)">
            {Array.from({ length: 15 }, (_, i) => {
              const y = 150 + i * 31;
              const w = 104 - Math.abs(i - 7) * 4;
              return (
                <path
                  key={i}
                  d={`M${320 - w} ${y} Q320 ${y + 18} ${320 + w} ${y}`}
                  stroke={i % 2 === 0 ? "#6b2e12" : "#ffcf86"}
                  strokeOpacity={i % 2 === 0 ? 0.72 : 0.34}
                  strokeWidth={i % 2 === 0 ? 5 : 2.5}
                  strokeLinecap="round"
                />
              );
            })}
            <ellipse cx="286" cy="300" rx="10" ry="46" fill="#7a3a16" opacity="0.3" transform="rotate(-8 286 300)" />
            <ellipse cx="358" cy="430" rx="9" ry="52" fill="#5a260f" opacity="0.32" transform="rotate(9 358 430)" />
            <rect className="ps-sweep" x="120" y="90" width="130" height="560" fill="url(#psSweep)" />
          </g>

          <path
            d="M320 246c-72 8-96 52-94 122 2 62 18 114 42 160 20 38 34 54 52 60 18-6 32-22 52-60 24-46 40-98 42-160 2-70-22-114-94-122Z"
            stroke="#ffd796"
            strokeOpacity="0.22"
            strokeWidth="2"
          />
          <path
            d="M320 112C278 124 266 158 272 198c4 30 20 52 48 60 28-8 44-30 48-60 6-40-6-74-48-86Z"
            stroke="#ffd796"
            strokeOpacity="0.25"
            strokeWidth="2"
          />
        </g>

        {/* Grill base plate — fire stays inside the cabinet, not on the floor */}
        <ellipse cx="320" cy="636" rx="168" ry="18" fill="#1a120d" stroke="#d6a23a" strokeOpacity="0.3" strokeWidth="2" />
        <ellipse cx="320" cy="634" rx="118" ry="8" fill="#f97316" opacity="0.28" />

        {/* Embers */}
        <g className="ps-embers">
          {EMBERS.map((e, i) => (
            <circle
              key={i}
              className="ps-ember"
              cx={e.x}
              cy={e.y}
              r={e.size}
              fill={i % 3 === 0 ? "#fff0c4" : i % 3 === 1 ? "#fbbf24" : "#fb923c"}
              style={{ "--ember-dur": `${e.dur}s`, "--ember-delay": `${e.delay}s`, "--ember-dx": `${e.dx}px` } as CSSProperties}
            />
          ))}
        </g>

        {/* Steam / smoke rising behind spit */}
        <g className="ps-smoke">
          <ellipse cx="296" cy="130" rx="34" ry="64" fill="#f6ead6" opacity="0.12" />
          <ellipse cx="338" cy="96" rx="44" ry="76" fill="#f6ead6" opacity="0.1" />
          <ellipse cx="316" cy="62" rx="52" ry="66" fill="#f6ead6" opacity="0.08" />
        </g>

        {/* Floating spice glints */}
        <g className="ps-glints" fill="#f7d58b">
          <path d="M102 238l4 10 10 4-10 4-4 10-4-10-10-4 10-4 4-10Z" opacity="0.7" />
          <path d="M536 302l3 8 8 3-8 3-3 8-3-8-8-3 8-3 3-8Z" opacity="0.6" />
          <path d="M482 148l2.5 6.5 6.5 2.5-6.5 2.5-2.5 6.5-2.5-6.5-6.5-2.5 6.5-2.5 2.5-6.5Z" opacity="0.5" />
          <circle cx="148" cy="474" r="3" opacity="0.55" />
          <circle cx="506" cy="498" r="2.5" opacity="0.5" />
        </g>
      </svg>
    </div>
  );
}
