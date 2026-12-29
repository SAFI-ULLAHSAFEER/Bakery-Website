"use client";

/**
 * ProductScene3D — product-detail-only ambient backdrop.
 * A layered shawarma cone slowly turning on a vertical skewer over a glowing
 * broiler, with flickering flames behind, rising smoke, drifting embers and
 * orbit rings.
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

/* Tapered shawarma cone silhouette, centred on x = 320 */
const CONE_PATH =
  "M320 112C276 112 244 128 240 158c-4 52 10 112 22 182 12 68 28 130 38 196 3 20 37 20 40 0 10-66 26-128 38-196 12-70 26-130 22-182-4-30-36-46-80-46Z";

/* Wavy meat ribbons; each row repeats every 80px so the layer can scroll
   seamlessly to suggest the cone turning on the skewer. */
const WAVE_ROWS = Array.from({ length: 23 }, (_, i) => {
  const y = 122 + i * 20;
  const amp = 7 + (i % 3) * 2;
  const dir = i % 2 === 0 ? -1 : 1;
  let d = `M-170 ${y}q20 ${amp * dir} 40 0`;
  for (let k = 0; k < 28; k += 1) d += "t40 0";
  return { d, dark: i % 2 === 0 };
});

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
            <stop offset="0%" stopColor="#f9b25a" />
            <stop offset="36%" stopColor="#e07f30" />
            <stop offset="70%" stopColor="#b4541f" />
            <stop offset="100%" stopColor="#692d10" />
          </linearGradient>
          <linearGradient id="psConeShade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#120905" stopOpacity="0.9" />
            <stop offset="20%" stopColor="#120905" stopOpacity="0" />
            <stop offset="45%" stopColor="#ffe2b0" stopOpacity="0.24" />
            <stop offset="60%" stopColor="#ffe2b0" stopOpacity="0" />
            <stop offset="80%" stopColor="#120905" stopOpacity="0" />
            <stop offset="100%" stopColor="#120905" stopOpacity="0.86" />
          </linearGradient>
          <radialGradient id="psDisc" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f9cf6a" stopOpacity="0.46" />
            <stop offset="60%" stopColor="#eeb949" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#eeb949" stopOpacity="0" />
          </radialGradient>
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
            <path d={CONE_PATH} />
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

        {/* Warm disc glowing behind the shawarma cone */}
        <circle className="ps-disc" cx="320" cy="336" r="176" fill="url(#psDisc)" />

        {/* Fire bed inside the grill, behind the spit */}
        <ellipse className="ps-fire-glow" cx="320" cy="566" rx="168" ry="62" fill="url(#psFireGlow)" />
        <g className="ps-flames" transform="translate(-12 -52)">
          <path className="ps-flame ps-flame-a" d="M236 642c-6-34 10-58 22-78 4 22 18 30 16 54 10-10 12-26 10-40 22 24 24 46 14 66Z" fill="url(#psFlame)" />
          <path className="ps-flame ps-flame-b" d="M286 650c-8-42 16-62 28-90 10 26 26 42 22 68 12-8 14-22 14-36 18 26 18 44 8 58Z" fill="url(#psFlame)" />
          <path className="ps-flame ps-flame-c" d="M344 646c-10-36 12-58 26-84 6 22 22 34 18 56 12-12 12-24 10-38 20 22 22 46 12 66Z" fill="url(#psFlame)" />
          <path className="ps-flame ps-flame-d" d="M398 642c-6-28 10-46 20-64 4 18 16 26 14 44 8-8 10-20 8-32 20 20 22 38 14 52Z" fill="url(#psFlame)" />
        </g>

        {/* Rotating shawarma cone on the vertical skewer */}
        <g className="ps-spit">
          <g transform="translate(0 8)">
            <rect x="314" y="30" width="12" height="96" rx="5" fill="url(#psGold)" />
            <ellipse cx="320" cy="32" rx="19" ry="7" fill="#e8c27a" />
            <rect x="316" y="532" width="8" height="98" rx="4" fill="url(#psGold)" opacity="0.85" />

            <path d={CONE_PATH} fill="url(#psMeat)" />

            <g clipPath="url(#psMeatClip)">
              <g className="ps-meat-spin">
                {WAVE_ROWS.map((row, i) => (
                  <path
                    key={i}
                    d={row.d}
                    fill="none"
                    stroke={row.dark ? "#5f260e" : "#ffe0a8"}
                    strokeOpacity={row.dark ? 0.8 : 0.4}
                    strokeWidth={row.dark ? 5.5 : 3}
                    strokeLinecap="round"
                  />
                ))}
              </g>
              <rect x="230" y="100" width="180" height="480" fill="url(#psConeShade)" />
              <rect className="ps-sweep" x="120" y="90" width="130" height="560" fill="url(#psSweep)" />
            </g>

            <path d={CONE_PATH} stroke="#ffd796" strokeOpacity="0.24" strokeWidth="2" />
          </g>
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
