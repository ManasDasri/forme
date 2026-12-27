"use client";
import type { CSSProperties } from "react";
import { useId } from "react";
import "./pour-loader.css";

/** A cup that fills as work completes. Leave value out and it keeps filling and emptying. */
export function PourLoader({
  value,
  label = "Loading",
  color = "#7a4326",
  className = "",
}: {
  /** 0 to 100. */
  value?: number;
  label?: string;
  color?: string;
  className?: string;
}) {
  const clip = useId();
  const known = value !== undefined;
  const level = known ? Math.max(0, Math.min(100, value)) : 60;
  return (
    <span
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={known ? Math.round(level) : undefined}
      className={`forme-pour ${className}`}
      data-busy={!known || undefined}
      style={{ "--forme-pour": color, "--forme-pour-level": level / 100 } as CSSProperties}
    >
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <g className="forme-pour-steam">
          <path d="M44 32c-6-6 6-10 0-18" />
          <path d="M60 30c-6-6 6-10 0-18" />
          <path d="M76 32c-6-6 6-10 0-18" />
        </g>
        <path className="forme-pour-handle" d="M92 56h6a12 12 0 0 1 0 24h-9" />
        <path className="forme-pour-cup" d="M24 44h72l-5 48a14 14 0 0 1-14 12H43a14 14 0 0 1-14-12Z" />
        <clipPath id={clip}>
          <path d="M28.4 48h63.2l-4.5 43.5a10 10 0 0 1-10 8.5H43a10 10 0 0 1-10-8.5Z" />
        </clipPath>
        <g clipPath={`url(#${clip})`}>
          <g className="forme-pour-fill">
            <path d="M-60 52q15-6 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0v60H-60Z" />
          </g>
        </g>
      </svg>
      {known && <b>{Math.round(level)}%</b>}
    </span>
  );
}
