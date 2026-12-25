"use client";
import type { CSSProperties } from "react";
import "./gauge.css";

const SWEEP = 240;
/** An instrument dial with a needle that overshoots and settles, like a real one. */
export function Gauge({
  value,
  min = 0,
  max = 100,
  label,
  unit = "",
  redFrom,
  major = 6,
  className = "",
}: {
  value: number;
  min?: number;
  max?: number;
  label: string;
  unit?: string;
  /** Marks the dial red from this value up. */
  redFrom?: number;
  /** How many numbered marks to print. */
  major?: number;
  className?: string;
}) {
  const portion = (v: number) => Math.max(0, Math.min(1, (v - min) / (max - min || 1)));
  const point = (p: number, r: number) => {
    const a = ((p * SWEEP - SWEEP / 2 - 90) * Math.PI) / 180;
    // Rounded so server and browser print the same digits.
    return [(100 + Math.cos(a) * r).toFixed(2), (100 + Math.sin(a) * r).toFixed(2)];
  };
  const minor = (major - 1) * 5;
  const red = redFrom === undefined ? null : portion(redFrom);
  return (
    <div
      className={`forme-gauge ${className}`}
      role="meter"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={`${value} ${unit}`.trim()}
      style={{ "--forme-gauge-turn": `${portion(value) * SWEEP - SWEEP / 2}deg` } as CSSProperties}
    >
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <circle className="is-face" cx="100" cy="100" r="96" />
        {red !== null && red < 1 && (
          <path className="is-red" d={`M${point(red, 82).join(" ")} A82 82 0 ${(1 - red) * SWEEP > 180 ? 1 : 0} 1 ${point(1, 82).join(" ")}`} />
        )}
        {Array.from({ length: minor + 1 }, (_, i) => {
          const [x1, y1] = point(i / minor, 86);
          const [x2, y2] = point(i / minor, i % 5 ? 80 : 73);
          return <line key={i} className={i % 5 ? undefined : "is-major"} x1={x1} y1={y1} x2={x2} y2={y2} />;
        })}
        {Array.from({ length: major }, (_, i) => {
          const [x, y] = point(i / (major - 1), 59);
          return (
            <text key={i} x={x} y={y}>
              {Math.round(min + ((max - min) * i) / (major - 1))}
            </text>
          );
        })}
        <text className="is-label" x="100" y="136">
          {label}
        </text>
        <text className="is-value" x="100" y="162">
          {value.toLocaleString("en-US")}
          {unit && ` ${unit}`}
        </text>
        <g className="is-needle">
          <path d="M98.2 114 99.2 28h1.6l1 86Z" />
          <circle cx="100" cy="100" r="9" />
          <circle className="is-pin" cx="100" cy="100" r="3" />
        </g>
      </svg>
    </div>
  );
}
