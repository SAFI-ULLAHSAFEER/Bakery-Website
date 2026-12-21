import type { ReactNode } from "react";

const PARTICLE_TONES = ["gold", "cream", "olive", "saffron", "terra"] as const;

function Layer({ id, z, children }: { id: string; z: number; children: ReactNode }) {
  return (
    <div className={`shawarma-layer shawarma-layer--${id}`} data-shawarma-layer={id} style={{ zIndex: z }}>
      <svg className="shawarma-svg" viewBox="0 0 480 360" focusable="false" aria-hidden>
        {children}
      </svg>
    </div>
  );
}

export function ShawarmaStack({ className }: { className?: string }) {
  return (
    <div className={className ? `shawarma-art ${className}` : "shawarma-art"} aria-hidden>
      <span className="shawarma-glow" />

      <Layer id="khubz" z={1}>
        <ellipse cx="240" cy="306" rx="174" ry="22" fill="#2b160e" opacity="0.16" />
        <path
          d="M58 268c-10-22 8-44 50-58 46-16 104-22 160-20 60 2 114 12 146 30 24 14 30 34 16 50-16 18-54 30-104 36-60 8-136 8-190 0-40-6-68-18-78-38Z"
          fill="#E9BD80"
          stroke="#3A1D0E"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path
          d="M78 252c30 14 78 21 142 22 82 1 152-8 198-26"
          fill="none"
          stroke="#C88B46"
          strokeWidth="9"
          strokeLinecap="round"
          opacity="0.75"
        />
        <g fill="#B57534" opacity="0.45">
          <ellipse cx="136" cy="238" rx="16" ry="6" transform="rotate(-12 136 238)" />
          <ellipse cx="196" cy="224" rx="10" ry="4" transform="rotate(-6 196 224)" />
          <ellipse cx="292" cy="228" rx="15" ry="6" transform="rotate(8 292 228)" />
          <ellipse cx="356" cy="244" rx="12" ry="5" transform="rotate(12 356 244)" />
          <ellipse cx="172" cy="278" rx="9" ry="4" />
          <ellipse cx="330" cy="280" rx="11" ry="4" transform="rotate(-4 330 280)" />
        </g>
        <g fill="#F8E6C2" opacity="0.85">
          <ellipse cx="150" cy="252" rx="3" ry="1.6" transform="rotate(-18 150 252)" />
          <ellipse cx="228" cy="242" rx="3" ry="1.6" transform="rotate(10 228 242)" />
          <ellipse cx="318" cy="250" rx="3" ry="1.6" transform="rotate(-8 318 250)" />
          <ellipse cx="384" cy="258" rx="3" ry="1.6" transform="rotate(14 384 258)" />
          <ellipse cx="250" cy="268" rx="3" ry="1.6" transform="rotate(20 250 268)" />
        </g>
      </Layer>

      <Layer id="chicken" z={2}>
        <g stroke="#3A1D0E" strokeWidth="4" strokeLinejoin="round">
          <path
            d="M116 250c0-18 24-30 56-32 34-2 56 10 88 12 40 2 72-6 106-2 28 3 42 14 38 26-4 12-24 20-54 20-36 0-58-10-90-10-38 0-56 10-92 10-34 0-52-8-52-24Z"
            fill="#B65A34"
          />
          <path
            d="M146 235c4-15 28-23 56-23 30 0 48 10 76 12 32 2 62-6 88 0 18 4 24 14 18 21-6 7-24 11-48 10-32-1-52-9-82-8-32 1-48 8-76 7-22-1-35-9-32-19Z"
            fill="#C46B3E"
          />
          <path
            d="M196 219c6-11 24-17 48-16 24 1 40 8 62 9 22 1 42-4 58 0 12 3 14 11 6 15-10 5-28 5-50 4-26-1-42-7-66-7-20 0-34 5-50 4-14-1-14-6-8-9Z"
            fill="#A94F2C"
          />
        </g>
        <g fill="none" stroke="#D98A5C" strokeWidth="5" strokeLinecap="round" opacity="0.8">
          <path d="M158 252c32 4 56-2 84-3" />
          <path d="M300 236c24 2 44 0 62-4" />
          <path d="M224 224c20 2 38-2 58-2" />
        </g>
        <g fill="#7A3820" opacity="0.45">
          <ellipse cx="188" cy="242" rx="6" ry="3" />
          <ellipse cx="322" cy="244" rx="7" ry="3" />
          <ellipse cx="264" cy="216" rx="5" ry="2.5" />
        </g>
      </Layer>

      <Layer id="sauce" z={3}>
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M136 235c28 15 50 1 78 7 30 6 46 20 78 14 32-6 50-20 76-16"
            stroke="#FBF3E0"
            strokeWidth="13"
          />
          <path
            d="M160 218c26 12 46 0 72 6 26 6 44 18 72 12 24-5 40-16 62-13"
            stroke="#F7E8C8"
            strokeWidth="8"
            opacity="0.95"
          />
        </g>
        <g fill="#FBF3E0">
          <circle cx="205" cy="230" r="4" />
          <circle cx="268" cy="250" r="3.5" />
          <circle cx="330" cy="233" r="4.5" />
          <circle cx="352" cy="247" r="3" />
          <circle cx="242" cy="238" r="2.5" />
        </g>
      </Layer>

      <Layer id="pickles" z={4}>
        <g stroke="#3A1D0E" strokeWidth="3">
          <g transform="rotate(-20 168 216)">
            <ellipse cx="168" cy="216" rx="24" ry="11" fill="#7F9440" />
            <ellipse cx="168" cy="216" rx="14" ry="5" fill="#A9BD6D" />
          </g>
          <g transform="rotate(12 226 204)">
            <ellipse cx="226" cy="204" rx="22" ry="10" fill="#8C9F4B" />
            <ellipse cx="226" cy="204" rx="13" ry="4.5" fill="#B3C476" />
          </g>
          <g transform="rotate(-12 286 210)">
            <ellipse cx="286" cy="210" rx="23" ry="10" fill="#7F9440" />
            <ellipse cx="286" cy="210" rx="13" ry="5" fill="#A9BD6D" />
          </g>
          <g transform="rotate(22 342 216)">
            <ellipse cx="342" cy="216" rx="21" ry="9" fill="#8C9F4B" />
            <ellipse cx="342" cy="216" rx="12" ry="4" fill="#B3C476" />
          </g>
          <g transform="rotate(8 206 232)">
            <ellipse cx="206" cy="232" rx="20" ry="9" fill="#7F9440" />
            <ellipse cx="206" cy="232" rx="11" ry="4" fill="#A9BD6D" />
          </g>
          <g transform="rotate(-6 316 234)">
            <ellipse cx="316" cy="234" rx="20" ry="9" fill="#8C9F4B" />
            <ellipse cx="316" cy="234" rx="11" ry="4" fill="#B3C476" />
          </g>
        </g>
      </Layer>

      <Layer id="fries" z={5}>
        <g stroke="#3A1D0E" strokeWidth="4">
          <g transform="translate(162 270) rotate(-42)">
            <rect x="-10" y="-128" width="20" height="128" rx="10" fill="#E8AD45" />
            <rect x="-3" y="-114" width="5" height="98" rx="2.5" fill="#F4C96F" stroke="none" />
          </g>
          <g transform="translate(204 276) rotate(-24)">
            <rect x="-10" y="-146" width="20" height="146" rx="10" fill="#EFB74F" />
            <rect x="-3" y="-132" width="5" height="112" rx="2.5" fill="#F6D07E" stroke="none" />
          </g>
          <g transform="translate(246 280) rotate(-8)">
            <rect x="-10" y="-154" width="20" height="154" rx="10" fill="#E8AD45" />
            <rect x="-3" y="-140" width="5" height="120" rx="2.5" fill="#F4C96F" stroke="none" />
          </g>
          <g transform="translate(288 278) rotate(8)">
            <rect x="-10" y="-148" width="20" height="148" rx="10" fill="#EFB74F" />
            <rect x="-3" y="-134" width="5" height="114" rx="2.5" fill="#F6D07E" stroke="none" />
          </g>
          <g transform="translate(330 272) rotate(24)">
            <rect x="-10" y="-138" width="20" height="138" rx="10" fill="#E8AD45" />
            <rect x="-3" y="-124" width="5" height="106" rx="2.5" fill="#F4C96F" stroke="none" />
          </g>
          <g transform="translate(366 266) rotate(42)">
            <rect x="-10" y="-120" width="20" height="120" rx="10" fill="#EFB74F" />
            <rect x="-3" y="-106" width="5" height="92" rx="2.5" fill="#F6D07E" stroke="none" />
          </g>
        </g>
      </Layer>

      <Layer id="wrap" z={6}>
        <ellipse cx="330" cy="312" rx="128" ry="16" fill="#2B160E" opacity="0.14" />
        <g transform="rotate(-10 320 230)">
          <path
            d="M212 202c6-26 28-42 56-45l124-15c32-4 56 16 60 44 4 28-16 52-46 56l-130 16c-30 4-56-16-60-44-2-7-2-10-4-12Z"
            fill="#EAC287"
            stroke="#3A1D0E"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <path
            d="M244 252c50 8 120 2 172-20"
            fill="none"
            stroke="#D9AC6C"
            strokeWidth="8"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M268 168c48 8 96 18 142 34"
            fill="none"
            stroke="#C8873F"
            strokeWidth="7"
            strokeLinecap="round"
            opacity="0.9"
          />
          <path
            d="M288 154c44 12 88 26 128 46"
            fill="none"
            stroke="#C8873F"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.5"
          />
          <path
            d="M324 148c22 6 44 14 64 22"
            fill="none"
            stroke="#F6DBA8"
            strokeWidth="6"
            strokeLinecap="round"
            opacity="0.75"
          />

          <g stroke="#3A1D0E" strokeWidth="3.5">
            <rect x="182" y="172" width="12" height="54" rx="6" fill="#E8AD45" transform="rotate(-38 188 199)" />
            <rect x="196" y="158" width="11" height="50" rx="5.5" fill="#EFB74F" transform="rotate(-14 201 183)" />
          </g>
          <ellipse cx="220" cy="215" rx="31" ry="45" fill="#8A4526" stroke="#3A1D0E" strokeWidth="4" transform="rotate(-10 220 215)" />
          <ellipse cx="222" cy="216" rx="21" ry="34" fill="#B7653B" transform="rotate(-10 222 216)" />
          <g fill="#FBF3E0">
            <circle cx="220" cy="198" r="5" />
            <circle cx="233" cy="214" r="3.5" />
            <circle cx="214" cy="228" r="4" />
          </g>
          <g fill="#7F9440">
            <circle cx="230" cy="228" r="6" />
            <circle cx="212" cy="208" r="4.5" />
          </g>
          <circle cx="224" cy="238" r="5" fill="#E8AD45" />
          <path d="M208 216c8 2 16 0 24-4" fill="none" stroke="#C46B3E" strokeWidth="6" strokeLinecap="round" />

          <g transform="rotate(8 352 268)">
            <rect x="286" y="236" width="140" height="62" rx="8" fill="#F7EDD9" stroke="#3A1D0E" strokeWidth="4" />
            <rect x="286" y="251" width="140" height="10" fill="#D6A23A" />
            <rect x="294" y="276" width="124" height="2" fill="#3A1D0E" opacity="0.14" />
            <text
              x="356"
              y="291"
              textAnchor="middle"
              fontFamily="ui-sans-serif, system-ui, sans-serif"
              fontSize="10"
              fontWeight="800"
              letterSpacing="3.4"
              fill="#1A2948"
            >
              LAAM
            </text>
          </g>
        </g>
        <path d="M214 176c24-16 54-20 84-14" fill="none" stroke="#F8E3B8" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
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
