"use client";
import type { HTMLAttributes, PointerEvent } from "react";
import "./holo-card.css";

/** A trading card with real-feeling foil: it tilts, and the rainbow slides with the light. */
export function HoloCard({ children, className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    const node = e.currentTarget;
    const r = node.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width,
      y = (e.clientY - r.top) / r.height;
    node.style.setProperty("--forme-holo-x", x.toFixed(3));
    node.style.setProperty("--forme-holo-y", y.toFixed(3));
    node.dataset.held = "";
  };
  return (
    <div
      {...props}
      className={`forme-holo ${className}`}
      onPointerMove={(e) => {
        tilt(e);
        props.onPointerMove?.(e);
      }}
      onPointerLeave={(e) => {
        delete e.currentTarget.dataset.held;
        e.currentTarget.style.removeProperty("--forme-holo-x");
        e.currentTarget.style.removeProperty("--forme-holo-y");
        props.onPointerLeave?.(e);
      }}
    >
      <div className="forme-holo-card">
        {children}
        <span className="forme-holo-foil" aria-hidden="true" />
        <span className="forme-holo-glare" aria-hidden="true" />
      </div>
    </div>
  );
}
