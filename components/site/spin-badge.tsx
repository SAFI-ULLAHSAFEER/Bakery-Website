/**
 * SpinBadge — rotating circular text badge
 * SVG-based circular text that continuously rotates
 */

export function SpinBadge({
  text = "LAAM · SHAWARMA & FALAFEL · FRESH DAILY ·",
  size = 140,
  className = "",
}: {
  text?: string;
  size?: number;
  className?: string;
}) {
  const r = size / 2 - 12;
  const circumference = 2 * Math.PI * r;
  const id = `spin-badge-path-${Math.round(size)}`;

  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={`spin-badge ${className}`}
      style={{ willChange: "transform" }}
    >
      <defs>
        <path
          id={id}
          d={`M ${size / 2},${size / 2 - r} a ${r},${r} 0 1,1 -0.001,0`}
        />
      </defs>
      {/* Outer ring */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="rgba(216,192,160,0.35)"
        strokeWidth="1"
      />
      {/* Rotating text */}
      <text
        fontSize="10"
        fontWeight="800"
        letterSpacing="2.5"
        fill="rgba(216,192,160,0.9)"
        fontFamily="var(--font-poster)"
        textAnchor="start"
        style={{ textTransform: "uppercase", direction: "ltr", unicodeBidi: "isolate" }}
      >
        <textPath href={`#${id}`} startOffset="0%">
          {text}
        </textPath>
      </text>
      {/* Center star/diamond */}
      <text
        x={size / 2}
        y={size / 2 + 5}
        textAnchor="middle"
        fontSize="18"
        fill="rgba(216,192,160,0.75)"
      >
        ✦
      </text>
    </svg>
  );
}
