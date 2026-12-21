export function EdgeWave({
  top,
  bottom,
  flip = false,
}: {
  top: string;
  bottom: string;
  flip?: boolean;
}) {
  return (
    <div
      aria-hidden
      className="edge-wave"
      style={{ backgroundColor: top, transform: flip ? "scaleX(-1)" : undefined }}
    >
      <svg viewBox="0 0 1440 48" preserveAspectRatio="none" className="h-full w-full">
        <path
          d="M0,26 C40,4 80,4 120,26 C160,48 200,48 240,26 C280,4 320,4 360,26 C400,48 440,48 480,26 C520,4 560,4 600,26 C640,48 680,48 720,26 C760,4 800,4 840,26 C880,48 920,48 960,26 C1000,4 1040,4 1080,26 C1120,48 1160,48 1200,26 C1240,4 1280,4 1320,26 C1360,48 1400,48 1440,26 L1440,48 L0,48 Z"
          fill={bottom}
        />
      </svg>
    </div>
  );
}
