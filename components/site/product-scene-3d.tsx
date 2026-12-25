"use client";

/**
 * ProductScene3D — product-detail-only ambient backdrop.
 * Real LAAM food photos (shawarma, khubz, falafel, bread) drift softly around
 * the edges over a warm kitchen glow with rising spice specks and steam.
 */

import Image from "next/image";
import type { CSSProperties } from "react";

type Tile = {
  id: string;
  src: string;
  left?: string;
  right?: string;
  top?: string;
  size: string;
  rot: number;
  dur: number;
  delay: number;
  blur: number;
  opacity: number;
  shape: "circle" | "blob" | "card";
};

const TILES: Tile[] = [
  {
    id: "shawarma",
    src: "/brand/shawarma.png",
    left: "-3%",
    top: "10%",
    size: "clamp(8.5rem, 17vw, 17rem)",
    rot: -7,
    dur: 15,
    delay: -2,
    blur: 0.5,
    opacity: 0.92,
    shape: "blob",
  },
  {
    id: "khubz",
    src: "/brand/products/khubz-yemeni.webp",
    left: "1%",
    top: "58%",
    size: "clamp(5.5rem, 10vw, 10rem)",
    rot: 6,
    dur: 11,
    delay: -4,
    blur: 0.3,
    opacity: 0.9,
    shape: "circle",
  },
  {
    id: "wrap",
    src: "/brand/products/chicken-shawarma.webp",
    left: "14%",
    top: "35%",
    size: "clamp(4rem, 7vw, 7.5rem)",
    rot: 9,
    dur: 9,
    delay: -1,
    blur: 1.2,
    opacity: 0.68,
    shape: "circle",
  },
  {
    id: "falafel",
    src: "/brand/products/falafel-wrap.webp",
    right: "1%",
    top: "8%",
    size: "clamp(6.5rem, 12vw, 12rem)",
    rot: 7,
    dur: 13,
    delay: -5,
    blur: 0.5,
    opacity: 0.88,
    shape: "circle",
  },
  {
    id: "mixed",
    src: "/brand/products/mixed-shawarma.webp",
    right: "-2%",
    top: "50%",
    size: "clamp(7.5rem, 14vw, 14rem)",
    rot: -6,
    dur: 16,
    delay: -3,
    blur: 0.6,
    opacity: 0.9,
    shape: "blob",
  },
  {
    id: "bread",
    src: "/brand/products/classic-bread.webp",
    right: "12%",
    top: "74%",
    size: "clamp(4.5rem, 8vw, 8rem)",
    rot: -10,
    dur: 10,
    delay: -6,
    blur: 0.8,
    opacity: 0.8,
    shape: "circle",
  },
  {
    id: "platter",
    src: "/brand/products/shawarma-platter.webp",
    left: "41%",
    top: "84%",
    size: "clamp(4.5rem, 8vw, 8rem)",
    rot: 5,
    dur: 12,
    delay: -7,
    blur: 1.6,
    opacity: 0.5,
    shape: "circle",
  },
  {
    id: "falafel-plate",
    src: "/brand/products/falafel-platter.webp",
    left: "27%",
    top: "-4%",
    size: "clamp(4.5rem, 8vw, 8rem)",
    rot: -8,
    dur: 14,
    delay: -9,
    blur: 1.6,
    opacity: 0.55,
    shape: "blob",
  },
  {
    id: "pastry",
    src: "/brand/products/butter-croissant.webp",
    right: "27%",
    top: "-5%",
    size: "clamp(4rem, 7vw, 7rem)",
    rot: 10,
    dur: 11,
    delay: -8,
    blur: 1.5,
    opacity: 0.5,
    shape: "circle",
  },
];

const SPICES = [
  { x: 8, y: 82, dur: 15, delay: 0, size: 5 },
  { x: 16, y: 68, dur: 19, delay: 6, size: 4 },
  { x: 24, y: 90, dur: 13, delay: 2, size: 6 },
  { x: 33, y: 74, dur: 17, delay: 9, size: 4 },
  { x: 46, y: 94, dur: 21, delay: 4, size: 5 },
  { x: 58, y: 78, dur: 14, delay: 8, size: 4 },
  { x: 69, y: 88, dur: 18, delay: 1, size: 6 },
  { x: 79, y: 70, dur: 16, delay: 7, size: 4 },
  { x: 88, y: 92, dur: 12, delay: 3, size: 5 },
  { x: 94, y: 62, dur: 20, delay: 10, size: 4 },
  { x: 6, y: 48, dur: 18, delay: 5, size: 4 },
  { x: 91, y: 40, dur: 15, delay: 11, size: 5 },
] as const;

export function ProductScene3D() {
  return (
    <div className="product-bg" aria-hidden>
      <div className="product-bg-glow" />
      <span className="product-bg-steam product-bg-steam--left" />
      <span className="product-bg-steam product-bg-steam--right" />

      {TILES.map((tile) => (
        <span
          key={tile.id}
          className={`product-bg-tile product-bg-tile--${tile.shape}`}
          style={
            {
              left: tile.left,
              right: tile.right,
              top: tile.top,
              "--tile-size": tile.size,
              "--tile-rot": `${tile.rot}deg`,
              "--tile-dur": `${tile.dur}s`,
              "--tile-delay": `${tile.delay}s`,
              "--tile-blur": `${tile.blur}px`,
              "--tile-opacity": tile.opacity,
            } as CSSProperties
          }
        >
          <Image src={tile.src} alt="" fill sizes="272px" draggable={false} className="object-cover" />
        </span>
      ))}

      <div className="product-bg-spices">
        {SPICES.map((sp, index) => (
          <span
            key={index}
            className="product-bg-spice"
            style={
              {
                left: `${sp.x}%`,
                top: `${sp.y}%`,
                width: `${sp.size}px`,
                height: `${sp.size}px`,
                "--sp-dur": `${sp.dur}s`,
                "--sp-delay": `${sp.delay}s`,
                "--sp-x": `${index % 2 === 0 ? 1 : -1}${10 + (index % 4) * 6}px`,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
