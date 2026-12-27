"use client";
import type { CSSProperties } from "react";
import "./cradle-loader.css";

/** Newton's cradle. The end balls trade places for as long as you need them to. */
export function CradleLoader({ size = 120, label = "Loading", className = "" }: { size?: number; label?: string; className?: string }) {
  return (
    <span role="status" className={`forme-cradle ${className}`} style={{ "--forme-cradle": `${size}px` } as CSSProperties}>
      {[0, 1, 2, 3, 4].map((i) => (
        <i key={i} aria-hidden="true" />
      ))}
      <span className="forme-cradle-sr">{label}</span>
    </span>
  );
}
