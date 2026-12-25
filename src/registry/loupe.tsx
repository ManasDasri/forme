"use client";
import type { CSSProperties } from "react";
import { useState } from "react";
import "./loupe.css";

/** A magnifying glass over an image. Move it with a pointer or finger, or with the arrow keys. */
export function Loupe({
  src,
  alt,
  zoom = 2.6,
  size = 150,
  className = "",
}: {
  src: string;
  alt: string;
  zoom?: number;
  size?: number;
  className?: string;
}) {
  const [at, setAt] = useState({ x: 0.62, y: 0.6 });
  const move = (x: number, y: number) => setAt({ x: Math.max(0, Math.min(1, x)), y: Math.max(0, Math.min(1, y)) });
  return (
    <div
      className={`forme-loupe ${className}`}
      role="group"
      tabIndex={0}
      aria-label={`Magnifier over: ${alt}. Use the arrow keys to move it.`}
      style={{ "--forme-loupe-x": at.x, "--forme-loupe-y": at.y, "--forme-loupe-zoom": zoom, "--forme-loupe-size": `${size}px` } as CSSProperties}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        move((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
      }}
      onKeyDown={(e) => {
        const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (!by) return;
        e.preventDefault();
        move(at.x + by[0] * 0.05, at.y + by[1] * 0.05);
      }}
    >
      <img src={src} alt={alt} draggable={false} />
      <span className="forme-loupe-glass" aria-hidden="true">
        <span>
          <img src={src} alt="" />
        </span>
      </span>
    </div>
  );
}
