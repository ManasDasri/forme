"use client";
import type { CSSProperties } from "react";
import { useState } from "react";
import "./donut-chart.css";

export interface DonutPart {
  label: string;
  value: number;
  color?: string;
}
/** Parts of a whole. Press parts in the list to add them up, and the middle gives the sum. */
export function DonutChart({
  label,
  parts,
  format = (v) => v.toLocaleString("en-US"),
  other = 3,
  className = "",
}: {
  label: string;
  parts: DonutPart[];
  format?: (value: number) => string;
  /** Slices under this percentage are gathered into one called Other. 0 keeps them all. */
  other?: number;
  className?: string;
}) {
  const [picked, setPicked] = useState<string[]>([]);
  const [over, setOver] = useState<string | null>(null);
  const real = parts.filter((p) => p.value > 0).sort((a, b) => b.value - a.value);
  const total = real.reduce((sum, p) => sum + p.value, 0);
  const tiny = real.filter((p) => (p.value / total) * 100 < other);
  // One small slice alone gains nothing from a vaguer name.
  const gather = tiny.length > 1;
  const slices: (DonutPart & { inside?: string })[] = gather
    ? [
        ...real.filter((p) => !tiny.includes(p)),
        { label: "Other", value: tiny.reduce((sum, p) => sum + p.value, 0), inside: tiny.map((p) => p.label).join(", ") },
      ]
    : real;
  const share = (value: number) => {
    const p = total ? (value / total) * 100 : 0;
    return p > 0 && p < 1 ? "<1%" : `${Math.round(p)}%`;
  };
  const shown = slices.filter((s) => (over ? s.label === over : picked.includes(s.label)));
  const sum = shown.reduce((all, s) => all + s.value, 0);
  const names = shown.map((s) => s.inside ?? s.label);
  const title = !shown.length ? label : names.length > 2 ? `${names.length} parts` : names.join(" and ");
  const figure = format(shown.length ? sum : total);
  const toggle = (name: string) => {
    setOver(null);
    setPicked(picked.includes(name) ? picked.filter((x) => x !== name) : [...picked, name]);
  };
  let start = 0;
  return (
    <div
      className={`forme-donut ${className}`}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !picked.length) return;
        e.preventDefault();
        setPicked([]);
        setOver(null);
      }}
    >
      <div className="forme-donut-body" data-some={shown.length ? "" : undefined}>
        <div className="forme-donut-ring">
          <svg viewBox="0 0 200 200" aria-hidden="true">
            {!slices.length && <circle className="is-none" cx="100" cy="100" r="80" />}
            {slices.map((s, i) => {
              const length = (s.value / total) * 100;
              const from = start;
              start += length;
              const gap = slices.length > 1 ? 1 : 0;
              return (
                <circle
                  key={s.label}
                  cx="100"
                  cy="100"
                  r="80"
                  pathLength="100"
                  data-on={shown.includes(s) || undefined}
                  style={{ stroke: tint(s, i), strokeDasharray: `${Math.max(0.5, length - gap).toFixed(3)} 100`, strokeDashoffset: (-from).toFixed(3) }}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setOver(s.label)}
                  onPointerLeave={() => setOver(null)}
                  onClick={() => toggle(s.label)}
                />
              );
            })}
          </svg>
          <p aria-hidden="true">
            <strong style={{ "--forme-donut-length": Math.max(5, figure.length) } as CSSProperties}>{figure}</strong>
            <span>{title}</span>
            {shown.length > 0 && <b>{share(sum)}</b>}
          </p>
        </div>
        <ul aria-label={`${label}, ${format(total)}`}>
          {slices.map((s, i) => (
            <li key={s.label}>
              <button
                type="button"
                aria-pressed={picked.includes(s.label)}
                data-on={shown.includes(s) || undefined}
                onPointerEnter={(e) => e.pointerType === "mouse" && setOver(s.label)}
                onPointerLeave={() => setOver(null)}
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && setOver(s.label)}
                onBlur={() => setOver(null)}
                onClick={() => toggle(s.label)}
              >
                <i style={{ background: tint(s, i) }} />
                <span>{s.label}</span>
                <span className="is-value">{format(s.value)}</span>
                <b>{share(s.value)}</b>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <span className="forme-donut-sr" role="status">
        {picked.length > 0 && !over && `${title}: ${figure}, ${share(sum)}`}
      </span>
    </div>
  );
}
// One ink, dark to light in order of size, so the order still reads without color.
const steps = [
  "color-mix(in oklab, var(--forme-donut-color), #000 38%)",
  "var(--forme-donut-color)",
  "color-mix(in oklab, var(--forme-donut-color), #fff 32%)",
  "color-mix(in oklab, var(--forme-donut-color), #fff 54%)",
  "color-mix(in oklab, var(--forme-donut-color), #fff 72%)",
];
const tint = (s: DonutPart & { inside?: string }, i: number) => s.color ?? (s.inside ? "var(--forme-donut-other)" : steps[i % steps.length]);
