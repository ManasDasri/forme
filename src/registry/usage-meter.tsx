"use client";
import type { CSSProperties } from "react";
import { useState } from "react";
import "./usage-meter.css";

export interface UsagePart {
  label: string;
  value: number;
  color?: string;
}
const span = (days: number) => {
  if (days < 1) return "less than a day";
  const [n, unit] = days < 14 ? [days, "day"] : days < 60 ? [days / 7, "week"] : days < 730 ? [days / 30.4, "month"] : [days / 365, "year"];
  const whole = Math.round(n);
  return `about ${whole} ${unit}${whole === 1 ? "" : "s"}`;
};

/** How much is used, by what, and how long the rest will last. Untick a part to see what clearing it would buy. */
export function UsageMeter({
  label,
  limit,
  parts,
  format = (v) => v.toLocaleString("en-US"),
  perDay,
  warnAt = 0.85,
  className = "",
}: {
  label: string;
  limit: number;
  parts: UsagePart[];
  format?: (value: number) => string;
  /** How much is added on a usual day. Gives the "full in about 9 days" line. */
  perDay?: number;
  /** The share of the limit, from 0 to 1, that counts as nearly full. */
  warnAt?: number;
  className?: string;
}) {
  const [without, setWithout] = useState<string[]>([]);
  const out = parts.filter((p) => without.includes(p.label));
  const used = parts.reduce((sum, p) => sum + (out.includes(p) ? 0 : Math.max(0, p.value)), 0);
  const left = limit - used;
  const state = left < 0 ? "over" : used >= limit * warnAt ? "near" : "fine";
  const scale = Math.max(limit, used) || 1;
  const lasts = left > 0 && perDay && perDay > 0 ? span(left / perDay) : "";
  const amount = left < 0 ? `${format(-left)} over` : `${format(left)} left`;
  const line = out.length
    ? `If cleared, ${left < 0 ? "still over the limit" : lasts ? `full in ${lasts}` : amount}`
    : state === "over"
      ? `Clear ${format(-left)} to get under the limit`
      : state === "near"
        ? left
          ? `Nearly full${lasts && `, ${lasts} to go`}`
          : "Full"
        : lasts
          ? `Full in ${lasts}`
          : "Plenty of room";
  const at = (v: number) => ({ "--forme-usage-at": `${((v / scale - 1) * 100).toFixed(2)}%` }) as CSSProperties;
  let end = 0;
  return (
    <div className={`forme-usage ${className}`} data-state={state} role="group" aria-label={label}>
      <div className="forme-usage-head">
        <span>{label}</span>
        <span>
          {format(used)} of {format(limit)}
        </span>
      </div>
      <strong>{amount}</strong>
      <p role="status">{line}</p>
      <div
        className="forme-usage-bar"
        role="meter"
        aria-label={`${label} used`}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={Math.min(used, limit)}
        aria-valuetext={`${format(used)} of ${format(limit)} used, ${amount}`}
      >
        <div>
          {parts.map((p, i) => {
            if (!out.includes(p)) end += Math.max(0, p.value);
            return <i key={p.label} style={{ ...at(end), zIndex: parts.length - i, background: tint(p, i) }} />;
          })}
          <i className="is-past" style={at(limit)} data-on={left < 0 || undefined}>
            <b />
          </i>
        </div>
        <i className="is-limit" style={at(limit)} data-on={left < 0 || undefined} />
      </div>
      <ul>
        {parts.map((p, i) => (
          <li key={p.label}>
            <label>
              <input
                type="checkbox"
                checked={!out.includes(p)}
                style={{ "--forme-usage-tint": tint(p, i) } as CSSProperties}
                onChange={(e) => setWithout(e.target.checked ? without.filter((x) => x !== p.label) : [...without, p.label])}
              />
              <span>{p.label}</span>
              <span>{format(p.value)}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
const steps = ["#000 40%", "#000 5%", "#fff 24%", "#fff 42%"];
const tint = (p: UsagePart, i: number) => p.color ?? `color-mix(in oklab, var(--forme-usage-color), ${steps[i % steps.length]})`;
