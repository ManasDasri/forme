"use client";
import type { CSSProperties, PointerEvent } from "react";
import { useRef, useState } from "react";
import "./knob.css";

const SWEEP = 270;
/** A machined knob. Turn it with a pointer, or use arrow keys, Page Up and Down, Home and End. */
export function Knob({
  label,
  min = 0,
  max = 100,
  step = 1,
  value,
  defaultValue = min,
  onChange,
  format = String,
  color = "#ff6a3d",
  ticks = 31,
  className = "",
}: {
  label: string;
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  format?: (value: number) => string;
  color?: string;
  ticks?: number;
  className?: string;
}) {
  const [own, setOwn] = useState(defaultValue);
  const current = value ?? own;
  const turn = useRef<{ angle: number; raw: number } | null>(null);
  const portion = (current - min) / (max - min || 1);
  const set = (next: number) => {
    const places = (String(step).split(".")[1] ?? "").length;
    const snapped = Number(Math.max(min, Math.min(max, min + Math.round((next - min) / step) * step)).toFixed(places));
    if (snapped === current) return;
    setOwn(snapped);
    onChange?.(snapped);
  };
  const angleOf = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI;
  };
  return (
    <div
      className={`forme-knob ${className}`}
      style={{ "--forme-knob-turn": `${portion * SWEEP - SWEEP / 2}deg`, "--forme-knob-color": color } as CSSProperties}
    >
      <div
        className="forme-knob-dial"
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={current}
        aria-valuetext={format(current)}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          turn.current = { angle: angleOf(e), raw: current };
        }}
        onPointerMove={(e) => {
          if (!turn.current) return;
          const angle = angleOf(e);
          // Shortest way round, so crossing the bottom never jumps.
          const delta = ((angle - turn.current.angle + 540) % 360) - 180;
          const raw = Math.max(min, Math.min(max, turn.current.raw + (delta / SWEEP) * (max - min)));
          turn.current = { angle, raw };
          set(raw);
        }}
        onPointerUp={() => (turn.current = null)}
        onPointerCancel={() => (turn.current = null)}
        onKeyDown={(e) => {
          const by = { ArrowUp: step, ArrowRight: step, ArrowDown: -step, ArrowLeft: -step, PageUp: step * 10, PageDown: -step * 10 }[e.key];
          if (by !== undefined) set(current + by);
          else if (e.key === "Home") set(min);
          else if (e.key === "End") set(max);
          else return;
          e.preventDefault();
        }}
      >
        {Array.from({ length: ticks }, (_, i) => (
          <i
            key={i}
            aria-hidden="true"
            data-lit={i / (ticks - 1) <= portion + 0.0001 || undefined}
            style={{ rotate: `${(i / (ticks - 1)) * SWEEP - SWEEP / 2}deg` }}
          />
        ))}
        <span className="forme-knob-cap" aria-hidden="true" />
        <span className="forme-knob-mark" aria-hidden="true" />
      </div>
      <output>{format(current)}</output>
      <span className="forme-knob-label">{label}</span>
    </div>
  );
}
