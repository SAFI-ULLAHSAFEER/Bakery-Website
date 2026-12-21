import type { CSSProperties } from "react";

/** Ultra-subtle SVG background doodles for plain cream/navy sections */
export function BrandDoodles({ variant = "cream" }: { variant?: "cream" | "navy" }) {
  const color = variant === "navy" ? "rgba(216,192,160,0.07)" : "rgba(26,41,72,0.055)";
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full"
      xmlns="http://www.w3.org/2000/svg"
      style={{ "--doodle-color": color } as CSSProperties}
    >
      {/* Geometric arch */}
      <path d="M 60 220 Q 60 160 120 160 Q 180 160 180 220" fill="none" stroke="var(--doodle-color)" strokeWidth="1.5" />
      <path d="M 70 220 Q 70 170 120 170 Q 170 170 170 220" fill="none" stroke="var(--doodle-color)" strokeWidth="1" />
      {/* Hanging lantern */}
      <line x1="120" y1="80" x2="120" y2="130" stroke="var(--doodle-color)" strokeWidth="1" />
      <ellipse cx="120" cy="150" rx="14" ry="22" fill="none" stroke="var(--doodle-color)" strokeWidth="1.2" />
      <line x1="106" y1="140" x2="134" y2="140" stroke="var(--doodle-color)" strokeWidth="0.8" />
      <line x1="106" y1="152" x2="134" y2="152" stroke="var(--doodle-color)" strokeWidth="0.8" />
      <ellipse cx="120" cy="170" rx="6" ry="4" fill="none" stroke="var(--doodle-color)" strokeWidth="1" />
      {/* Wheat sprig right */}
      <path d="M 480 100 Q 490 80 500 60" fill="none" stroke="var(--doodle-color)" strokeWidth="1" />
      <ellipse cx="488" cy="88" rx="5" ry="8" fill="none" stroke="var(--doodle-color)" strokeWidth="1" transform="rotate(-20 488 88)" />
      <ellipse cx="494" cy="74" rx="5" ry="8" fill="none" stroke="var(--doodle-color)" strokeWidth="1" transform="rotate(-10 494 74)" />
      <ellipse cx="500" cy="60" rx="5" ry="8" fill="none" stroke="var(--doodle-color)" strokeWidth="1" />
      {/* Olive branch left */}
      <path d="M 20 350 Q 40 330 60 310" fill="none" stroke="var(--doodle-color)" strokeWidth="1" />
      <ellipse cx="32" cy="340" rx="7" ry="4" fill="none" stroke="var(--doodle-color)" strokeWidth="1" transform="rotate(-30 32 340)" />
      <ellipse cx="44" cy="326" rx="7" ry="4" fill="none" stroke="var(--doodle-color)" strokeWidth="1" transform="rotate(-20 44 326)" />
      <ellipse cx="56" cy="314" rx="7" ry="4" fill="none" stroke="var(--doodle-color)" strokeWidth="1" transform="rotate(-10 56 314)" />
      {/* Arabic Lam لـ watermark — bottom right */}
      <text
        x="85%" y="85%"
        fontSize="96"
        fontFamily="serif"
        fill="var(--doodle-color)"
        textAnchor="middle"
        dominantBaseline="middle"
        style={{ userSelect: "none" }}
      >
        ل
      </text>
      {/* Geometric star top right */}
      <polygon
        points="440,30 444,42 456,42 447,50 450,62 440,54 430,62 433,50 424,42 436,42"
        fill="none" stroke="var(--doodle-color)" strokeWidth="1"
      />
    </svg>
  );
}
