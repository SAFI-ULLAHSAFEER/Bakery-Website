import Image from "next/image";
import type { ReactNode } from "react";

const PARTICLE_TONES = ["gold", "cream", "olive", "saffron", "terra"] as const;

const BUILD_FRAMES = [
  { id: "khubz", z: 1, src: "/brand/build/01-khubz.webp", alt: "Warm khubz flatbread" },
  { id: "chicken", z: 2, src: "/brand/build/02-chicken.webp", alt: "Grilled chicken shawarma layered on khubz" },
  { id: "sauce", z: 3, src: "/brand/build/03-sauce.webp", alt: "Creamy garlic sauce pouring over the chicken" },
  { id: "pickles", z: 4, src: "/brand/build/04-pickles.webp", alt: "Crunchy pickles added to the shawarma" },
  { id: "fries", z: 5, src: "/brand/build/05-fries.webp", alt: "Golden fries added on top" },
  { id: "wrap", z: 6, src: "/brand/build/06-wrap.webp", alt: "Rolled chicken shawarma wrap with sauce oozing" },
] as const;

function Layer({
  id,
  z,
  src,
  alt,
  priority,
  children,
}: {
  id: string;
  z: number;
  src: string;
  alt: string;
  priority?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className={`shawarma-layer shawarma-layer--${id}`} data-shawarma-layer={id} style={{ zIndex: z }}>
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes="(max-width: 640px) 92vw, (max-width: 1024px) 26rem, 34rem"
        className="shawarma-photo"
        draggable={false}
      />
      {children}
    </div>
  );
}

export function ShawarmaStack({ className }: { className?: string }) {
  return (
    <div className={className ? `shawarma-art ${className}` : "shawarma-art"} aria-hidden>
      <span className="shawarma-glow" />

      {BUILD_FRAMES.map((frame, index) => (
        <Layer
          key={frame.id}
          id={frame.id}
          z={frame.z}
          src={frame.src}
          alt={frame.alt}
          priority={index === 0}
        >
          {frame.id === "sauce" ? <span className="shawarma-pour" /> : null}
        </Layer>
      ))}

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
