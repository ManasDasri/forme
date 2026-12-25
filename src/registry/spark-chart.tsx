"use client";
import type { CSSProperties } from "react";
import { useId, useState } from "react";
import "./spark-chart.css";

const W = 400,
  H = 150,
  PAD = 10;
/** A line you can run your finger along. The figure at the top follows, with the change since the start. */
export function SparkChart({
  points,
  label,
  format = (v) => v.toLocaleString("en-US"),
  up = "#1f8a56",
  down = "#d23b22",
  className = "",
}: {
  points: { label: string; value: number }[];
  label: string;
  format?: (value: number) => string;
  up?: string;
  down?: string;
  className?: string;
}) {
  const id = useId();
  const [at, setAt] = useState<number | null>(null);
  const last = points.length - 1;
  if (last < 1) return null;
  const values = points.map((p) => p.value);
  const low = Math.min(...values),
    high = Math.max(...values);
  const x = (i: number) => (i / last) * W;
  const y = (v: number) => H - PAD - ((v - low) / (high - low || 1)) * (H - PAD * 2);
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`).join("");
  const here = at ?? last;
  const change = values[here] - values[0];
  const percent = values[0] ? `${Math.abs((change / values[0]) * 100).toFixed(1)}%` : "";
  const text = `${format(values[here])}, ${points[here].label}`;
  return (
    <div className={`forme-spark ${className}`} style={{ "--forme-spark": change < 0 ? down : up } as CSSProperties}>
      <div className="forme-spark-head">
        <span>{at === null ? label : points[here].label}</span>
        <strong>{format(values[here])}</strong>
        <b>
          {change < 0 ? "▼" : "▲"} {percent}
        </b>
      </div>
      <div
        className="forme-spark-plot"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={here}
        aria-valuetext={text}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setAt(Math.max(0, Math.min(last, Math.round(((e.clientX - r.left) / r.width) * last))));
        }}
        onPointerLeave={() => setAt(null)}
        onBlur={() => setAt(null)}
        onKeyDown={(e) => {
          const by = { ArrowLeft: -1, ArrowRight: 1, Home: -last, End: last }[e.key];
          if (by === undefined) return;
          e.preventDefault();
          setAt(Math.max(0, Math.min(last, here + by)));
        }}
      >
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <clipPath id={id}>
            <rect width={x(here)} height={H} />
          </clipPath>
          <path className="is-rest" d={line} />
          <g clipPath={`url(#${id})`}>
            <path className="is-area" d={`${line}L${W} ${H}L0 ${H}Z`} />
            <path className="is-line" d={line} />
          </g>
        </svg>
        <i style={{ left: `${(x(here) / W) * 100}%`, top: `${(y(values[here]) / H) * 100}%` }} aria-hidden="true" />
      </div>
    </div>
  );
}
