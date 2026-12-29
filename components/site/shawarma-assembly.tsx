import type { CSSProperties, ReactNode } from "react";

const PARTICLE_TONES = ["gold", "cream", "olive", "saffron", "terra"] as const;

const emberStyle = (delay: string, dx: string) =>
  ({ "--ed": delay, "--dx": dx }) as CSSProperties;
const delayStyle = (name: string, value: string) => ({ [name]: value }) as CSSProperties;

function Layer({ id, z, children }: { id: string; z: number; children: ReactNode }) {
  return (
    <div className={`shawarma-layer shawarma-layer--${id}`} data-shawarma-layer={id} style={{ zIndex: z }}>
      <svg className="shawarma-svg" viewBox="0 0 480 360" focusable="false" aria-hidden>
        {children}
      </svg>
    </div>
  );
}

/* Grilled chicken shawarma strips laid across the khubz */
const CHICKEN_PIECES = [
  { cx: 158, cy: 204, rx: 32, ry: 17, rot: -8, fill: "#B65A34" },
  { cx: 212, cy: 196, rx: 34, ry: 18, rot: -3, fill: "#C46B3E" },
  { cx: 266, cy: 202, rx: 34, ry: 17, rot: 3, fill: "#A94F2C" },
  { cx: 316, cy: 200, rx: 32, ry: 17, rot: 8, fill: "#C46B3E" },
  { cx: 186, cy: 236, rx: 28, ry: 14, rot: 5, fill: "#A94F2C" },
  { cx: 244, cy: 240, rx: 29, ry: 14, rot: -3, fill: "#B65A34" },
  { cx: 302, cy: 236, rx: 27, ry: 14, rot: 8, fill: "#C46B3E" },
] as const;

const chickenHighlight = (cx: number, cy: number, rx: number, ry: number) =>
  `M${(cx - rx * 0.52).toFixed(1)} ${(cy - ry * 0.28).toFixed(1)}c${(rx * 0.34).toFixed(1)} -${(ry * 0.58).toFixed(1)} ${(rx * 0.82).toFixed(1)} -${(ry * 0.58).toFixed(1)} ${(rx * 1.16).toFixed(1)} -${(ry * 0.08).toFixed(1)}`;

const PICKLES = [
  { cx: 196, cy: 216, rot: -18, fill: "#7F9440", inner: "#A9BD6D", delay: "0.1s" },
  { cx: 240, cy: 206, rot: 8, fill: "#8C9F4B", inner: "#B3C476", delay: "0.35s" },
  { cx: 288, cy: 214, rot: -8, fill: "#7F9440", inner: "#A9BD6D", delay: "0.6s" },
  { cx: 334, cy: 210, rot: 14, fill: "#8C9F4B", inner: "#B3C476", delay: "0.8s" },
  { cx: 214, cy: 236, rot: 5, fill: "#7F9440", inner: "#A9BD6D", delay: "0.15s" },
  { cx: 266, cy: 236, rot: -6, fill: "#8C9F4B", inner: "#B3C476", delay: "0.45s" },
  { cx: 312, cy: 234, rot: 10, fill: "#7F9440", inner: "#A9BD6D", delay: "0.7s" },
  { cx: 174, cy: 230, rot: -4, fill: "#8C9F4B", inner: "#B3C476", delay: "0.9s" },
] as const;

const TOMATOES = [
  { cx: 226, cy: 198, delay: "0.2s" },
  { cx: 300, cy: 200, delay: "0.4s" },
  { cx: 352, cy: 222, delay: "0.65s" },
  { cx: 242, cy: 226, delay: "0.85s" },
] as const;

const FRIES = [
  { x: 168, y: 208, rot: 76, len: 110, fill: "#E8AD45", hi: "#F4C96F" },
  { x: 214, y: 199, rot: 97, len: 122, fill: "#EFB74F", hi: "#F6D07E" },
  { x: 260, y: 205, rot: 82, len: 126, fill: "#E8AD45", hi: "#F4C96F" },
  { x: 306, y: 208, rot: 100, len: 116, fill: "#EFB74F", hi: "#F6D07E" },
  { x: 336, y: 224, rot: 72, len: 96, fill: "#E8AD45", hi: "#F4C96F" },
  { x: 238, y: 228, rot: 90, len: 104, fill: "#EFB74F", hi: "#F6D07E" },
] as const;

export function ShawarmaStack({ className }: { className?: string }) {
  return (
    <div className={className ? `shawarma-art ${className}` : "shawarma-art"} aria-hidden>
      <span className="shawarma-glow" />

      <Layer id="khubz" z={1}>
        <ellipse cx="240" cy="296" rx="174" ry="20" fill="#2b160e" opacity="0.16" />
        <ellipse className="sh-heat" cx="240" cy="210" rx="180" ry="86" fill="#F6A640" />
        <path
          d="M70 206c0-46 66-76 170-78 106-2 178 26 178 72 0 48-70 78-176 80-104 2-172-26-172-74Z"
          fill="#E9BD80"
          stroke="#3A1D0E"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <ellipse cx="243" cy="204" rx="134" ry="52" fill="#F2D3A0" opacity="0.72" />
        <ellipse cx="243" cy="204" rx="134" ry="52" fill="none" stroke="#C88B46" strokeWidth="6" opacity="0.45" />
        <g fill="#B57534" opacity="0.42">
          <ellipse cx="132" cy="186" rx="17" ry="6" transform="rotate(-14 132 186)" />
          <ellipse cx="196" cy="152" rx="10" ry="4" transform="rotate(-6 196 152)" />
          <ellipse cx="292" cy="146" rx="14" ry="5" transform="rotate(6 292 146)" />
          <ellipse cx="360" cy="168" rx="12" ry="5" transform="rotate(12 360 168)" />
          <ellipse cx="376" cy="224" rx="10" ry="4" transform="rotate(8 376 224)" />
          <ellipse cx="316" cy="262" rx="12" ry="4" transform="rotate(-4 316 262)" />
          <ellipse cx="216" cy="268" rx="10" ry="4" />
          <ellipse cx="146" cy="244" rx="12" ry="5" transform="rotate(-10 146 244)" />
        </g>
        <g fill="#F8E6C2" opacity="0.85">
          <ellipse cx="166" cy="168" rx="3.4" ry="1.8" transform="rotate(-16 166 168)" />
          <ellipse cx="258" cy="150" rx="3.4" ry="1.8" transform="rotate(8 258 150)" />
          <ellipse cx="346" cy="196" rx="3.4" ry="1.8" transform="rotate(-6 346 196)" />
          <ellipse cx="118" cy="218" rx="3.4" ry="1.8" transform="rotate(12 118 218)" />
          <ellipse cx="286" cy="266" rx="3.4" ry="1.8" transform="rotate(18 286 266)" />
        </g>
        <g fill="none" stroke="#FBF3E0" strokeWidth="5" strokeLinecap="round">
          <path className="sh-steam" style={delayStyle("--sd", "0s")} d="M132 150c-10-12 8-20 2-32 6-10 2-18 6-26" />
          <path className="sh-steam" style={delayStyle("--sd", "1.1s")} d="M356 148c-10-12 8-20 2-32 6-10 2-18 6-26" />
        </g>
      </Layer>

      <Layer id="chicken" z={2}>
        <ellipse className="sh-heat" cx="240" cy="218" rx="142" ry="40" fill="#F97316" />
        {CHICKEN_PIECES.map((p, i) => (
          <g key={i} data-sh-piece>
            <g transform={`rotate(${p.rot} ${p.cx} ${p.cy})`}>
              <g className="sh-bop" style={delayStyle("--bd", `${(i * 0.27).toFixed(2)}s`)}>
                <ellipse cx={p.cx} cy={p.cy} rx={p.rx} ry={p.ry} fill={p.fill} stroke="#3A1D0E" strokeWidth="3.5" />
                <path d={chickenHighlight(p.cx, p.cy, p.rx, p.ry)} fill="none" stroke="#F0A870" strokeWidth="4.5" strokeLinecap="round" opacity="0.85" />
                <ellipse cx={p.cx + p.rx * 0.32} cy={p.cy + p.ry * 0.3} rx={p.rx * 0.2} ry={p.ry * 0.24} fill="#7A3820" opacity="0.42" />
              </g>
            </g>
          </g>
        ))}
        <g fill="#FFD9A0">
          <circle className="sh-ember" style={emberStyle("0s", "-12px")} cx="176" cy="204" r="3.2" />
          <circle className="sh-ember" style={emberStyle("0.6s", "10px")} cx="236" cy="192" r="2.6" />
          <circle className="sh-ember" style={emberStyle("1.1s", "-6px")} cx="296" cy="198" r="3.4" />
          <circle className="sh-ember" style={emberStyle("1.6s", "14px")} cx="342" cy="204" r="2.8" />
          <circle className="sh-ember" style={emberStyle("0.35s", "8px")} cx="264" cy="232" r="2.4" />
        </g>
      </Layer>

      <Layer id="sauce" z={3}>
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M136 208c14 15 28 15 42 0s28-15 42 0 28 15 42 0 28-15 42 0 28 15 42 0 28-15 42 0"
            stroke="#FBF3E0"
            strokeWidth="10"
          />
          <path
            className="sh-pour"
            d="M136 208c14 15 28 15 42 0s28-15 42 0 28 15 42 0 28-15 42 0 28 15 42 0 28-15 42 0"
            stroke="#FFFDF4"
            strokeWidth="4.5"
          />
          <path
            d="M160 232c12 11 24 11 36 0s24-11 36 0 24 11 36 0 24-11 36 0 24 11 36 0"
            stroke="#F7E8C8"
            strokeWidth="7"
            opacity="0.95"
          />
          <path
            className="sh-pour sh-pour--slow"
            d="M160 232c12 11 24 11 36 0s24-11 36 0 24 11 36 0 24-11 36 0 24 11 36 0"
            stroke="#FFF8E6"
            strokeWidth="3"
          />
        </g>
        <g fill="#FBF3E0">
          <circle className="sh-drop" style={delayStyle("--dd", "0s")} cx="196" cy="246" r="4" />
          <circle className="sh-drop" style={delayStyle("--dd", "0.5s")} cx="252" cy="250" r="3.5" />
          <circle className="sh-drop" style={delayStyle("--dd", "0.95s")} cx="304" cy="244" r="4.5" />
          <circle className="sh-drop" style={delayStyle("--dd", "1.3s")} cx="340" cy="238" r="3" />
          <circle className="sh-drop" style={delayStyle("--dd", "0.25s")} cx="224" cy="238" r="2.5" />
        </g>
      </Layer>

      <Layer id="pickles" z={4}>
        <g data-sh-piece>
          <g transform="translate(176 196) rotate(-10)">
            <g className="sh-bop" style={delayStyle("--bd", "0s")}>
              <path
                d="M-30 4c2-10 12-16 24-14 4-8 16-10 22-4 8-4 18 2 16 12 6 4 6 14-2 18-10 6-24 6-34 2-12 2-26-4-26-14Z"
                fill="#7F9440"
                stroke="#3A1D0E"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path d="M-16 4c8 4 18 4 26 0s16-4 22 0" fill="none" stroke="#A9BD6D" strokeWidth="4" strokeLinecap="round" />
            </g>
          </g>
        </g>
        <g data-sh-piece>
          <g transform="translate(256 192) rotate(5)">
            <g className="sh-bop" style={delayStyle("--bd", "0.25s")}>
              <path
                d="M-30 4c2-10 12-16 24-14 4-8 16-10 22-4 8-4 18 2 16 12 6 4 6 14-2 18-10 6-24 6-34 2-12 2-26-4-26-14Z"
                fill="#8C9F4B"
                stroke="#3A1D0E"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path d="M-16 4c8 4 18 4 26 0s16-4 22 0" fill="none" stroke="#B3C476" strokeWidth="4" strokeLinecap="round" />
            </g>
          </g>
        </g>
        <g data-sh-piece>
          <g transform="translate(330 202) rotate(-4)">
            <g className="sh-bop" style={delayStyle("--bd", "0.5s")}>
              <path
                d="M-30 4c2-10 12-16 24-14 4-8 16-10 22-4 8-4 18 2 16 12 6 4 6 14-2 18-10 6-24 6-34 2-12 2-26-4-26-14Z"
                fill="#7F9440"
                stroke="#3A1D0E"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path d="M-16 4c8 4 18 4 26 0s16-4 22 0" fill="none" stroke="#A9BD6D" strokeWidth="4" strokeLinecap="round" />
            </g>
          </g>
        </g>

        <g stroke="#3A1D0E" strokeWidth="3">
          {PICKLES.map((p, i) => (
            <g key={i} data-sh-piece>
              <g transform={`rotate(${p.rot} ${p.cx} ${p.cy})`}>
                <g className="sh-bop" style={delayStyle("--bd", p.delay)}>
                  <ellipse cx={p.cx} cy={p.cy} rx="21" ry="9" fill={p.fill} />
                  <ellipse cx={p.cx} cy={p.cy} rx="12" ry="4.5" fill={p.inner} stroke="none" />
                </g>
              </g>
            </g>
          ))}
        </g>

        {TOMATOES.map((t, i) => (
          <g key={i} data-sh-piece>
            <g className="sh-bop" style={delayStyle("--bd", t.delay)}>
              <circle cx={t.cx} cy={t.cy} r="7.5" fill="#D14B36" stroke="#3A1D0E" strokeWidth="2.5" />
              <ellipse cx={t.cx - 2.4} cy={t.cy - 2.4} rx="2.6" ry="1.8" fill="#F58A6C" />
            </g>
          </g>
        ))}
      </Layer>

      <Layer id="fries" z={5}>
        <g className="sh-fries" stroke="#3A1D0E" strokeWidth="3.5">
          {FRIES.map((f, i) => (
            <g key={i} data-sh-piece>
              <g transform={`translate(${f.x} ${f.y}) rotate(${f.rot})`}>
                <rect x="-8" y={-f.len / 2} width="16" height={f.len} rx="8" fill={f.fill} />
                <rect x="-2.5" y={-f.len / 2 + 12} width="5" height={f.len - 28} rx="2.5" fill={f.hi} stroke="none" />
              </g>
            </g>
          ))}
        </g>
      </Layer>

      <Layer id="wrap" z={6}>
        <ellipse cx="240" cy="296" rx="168" ry="18" fill="#2B160E" opacity="0.16" />
        <g className="sh-wrap-roll">
          <g transform="rotate(-9 240 206)">
            <path
              d="M104 208c0-34 32-54 78-56l112-2c44-1 78 22 82 56 4 34-28 56-72 58l-114 2c-48 1-86-22-86-58Z"
              fill="#EAC287"
              stroke="#3A1D0E"
              strokeWidth="5"
              strokeLinejoin="round"
            />
            <path d="M126 238c42 14 118 16 186 2" fill="none" stroke="#D9AC6C" strokeWidth="9" strokeLinecap="round" opacity="0.75" />
            <path d="M168 172c50-8 120-8 164 6" fill="none" stroke="#C8873F" strokeWidth="7" strokeLinecap="round" opacity="0.85" />
            <path d="M186 158c42-5 92-3 132 8" fill="none" stroke="#C8873F" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
            <path d="M214 154c26-1 52 3 72 9" fill="none" stroke="#F6DBA8" strokeWidth="6" strokeLinecap="round" opacity="0.75" />
            <path className="sh-shine" d="M196 162c34-3 70 0 104 10" fill="none" stroke="#FFF6DC" strokeWidth="5" strokeLinecap="round" />

            <g stroke="#B26A32" strokeWidth="9" strokeLinecap="round" opacity="0.5">
              <path d="M204 172l-20 66" />
              <path d="M250 166l-24 80" />
              <path d="M298 164l-26 84" />
              <path d="M338 172l-22 68" />
            </g>

            <g transform="rotate(-2 177 208)">
              <rect x="130" y="172" width="94" height="72" rx="7" fill="#F7EDD9" stroke="#3A1D0E" strokeWidth="4" />
              <rect x="133" y="186" width="88" height="10" fill="#D6A23A" />
              <rect x="140" y="230" width="74" height="2" fill="#3A1D0E" opacity="0.16" />
              <text
                x="177"
                y="217"
                textAnchor="middle"
                fontFamily="ui-sans-serif, system-ui, sans-serif"
                fontSize="15"
                fontWeight="800"
                letterSpacing="3.2"
                fill="#1A2948"
              >
                LAAM
              </text>
            </g>

            {/* Open end with fillings spilling out */}
            <ellipse cx="364" cy="206" rx="13" ry="42" fill="#6B3018" stroke="#3A1D0E" strokeWidth="4" />
            <path
              d="M364 176c10-12 28-12 34 0 12-4 22 6 18 16-6 8-16 10-24 8-6 8-20 8-26 0-8 2-16-4-14-12 2-6 8-10 12-12Z"
              fill="#7F9440"
              stroke="#3A1D0E"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path
              d="M366 224c10-10 26-8 32 2 10-2 20 6 16 16-8 6-18 8-26 6-8 6-20 4-24-4-6-2-8-12 2-20Z"
              fill="#8C9F4B"
              stroke="#3A1D0E"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <circle cx="388" cy="202" r="9" fill="#D14B36" stroke="#3A1D0E" strokeWidth="3" />
            <ellipse cx="385" cy="199" rx="3" ry="2" fill="#F58A6C" />
            <ellipse cx="378" cy="228" rx="13" ry="10" fill="#B65A34" stroke="#3A1D0E" strokeWidth="3.5" transform="rotate(16 378 228)" />
            <path d="M368 226c6-4 12-4 18-1" fill="none" stroke="#F0A870" strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />
            <g transform="translate(384 190) rotate(118)" stroke="#3A1D0E" strokeWidth="3">
              <rect x="-6" y="-34" width="12" height="68" rx="6" fill="#EFB74F" />
              <rect x="-1.5" y="-25" width="3" height="48" rx="1.5" fill="#F6D07E" stroke="none" />
            </g>
            <g transform="translate(382 228) rotate(64)" stroke="#3A1D0E" strokeWidth="3">
              <rect x="-6" y="-32" width="12" height="64" rx="6" fill="#E8AD45" />
              <rect x="-1.5" y="-23" width="3" height="44" rx="1.5" fill="#F4C96F" stroke="none" />
            </g>
            <path d="M356 186c10 10 12 28 4 42" fill="none" stroke="#FBF3E0" strokeWidth="8" strokeLinecap="round" />
            <circle cx="362" cy="240" r="4" fill="#FBF3E0" />
          </g>
        </g>

        {/* Steam rising off the finished wrap */}
        <g fill="none" stroke="#FBF3E0" strokeWidth="5" strokeLinecap="round">
          <path className="sh-steam" style={delayStyle("--sd", "0.3s")} d="M212 136c-10-12 8-20 2-32 6-10 2-18 6-26" />
          <path className="sh-steam" style={delayStyle("--sd", "1.2s")} d="M292 128c-10-14 8-22 2-36 6-10 2-20 6-28" />
          <path className="sh-steam" style={delayStyle("--sd", "1.9s")} d="M356 138c-10-12 8-20 2-32 6-10 2-18 6-26" />
        </g>

        {/* Twinkling sparkles around the wrapped shawarma */}
        <g fill="#F7D58B">
          <path className="sh-spark" style={delayStyle("--kd", "0s")} d="M96 100l4 10 10 4-10 4-4 10-4-10-10-4 10-4 4-10Z" />
          <path className="sh-spark" style={delayStyle("--kd", "0.7s")} d="M408 62l3 8 8 3-8 3-3 8-3-8-8-3 8-3 3-8Z" />
          <path className="sh-spark" style={delayStyle("--kd", "1.3s")} d="M428 196l2.5 6.5 6.5 2.5-6.5 2.5-2.5 6.5-2.5-6.5-6.5-2.5 6.5-2.5 2.5-6.5Z" />
        </g>
      </Layer>

      <div className="shawarma-particles">
        {Array.from({ length: 18 }, (_, index) => (
          <span
            key={index}
            data-shawarma-particle
            className={`shawarma-particle shawarma-particle--${PARTICLE_TONES[index % PARTICLE_TONES.length]}`}
          />
        ))}
      </div>
    </div>
  );
}
