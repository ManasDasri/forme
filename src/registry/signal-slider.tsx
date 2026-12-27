"use client";
import type { CSSProperties } from "react";
import { useState } from "react";
import "./signal-slider.css";

/** A native range input over a scale that swells around the thumb, with a large live readout. */
export function SignalSlider({
  label,
  min = 0,
  max = 100,
  step = 1,
  value,
  defaultValue,
  onChange,
  format = String,
  color = "#e9492b",
  name,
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
  name?: string;
  className?: string;
}) {
  const [own, setOwn] = useState(defaultValue ?? min);
  const current = value ?? own;
  const at = max === min ? 0 : (current - min) / (max - min);
  // With few enough steps, every mark is a real stop.
  const steps = Math.round((max - min) / step);
  const marks = steps >= 1 && steps <= 36 ? steps : 36;
  return (
    <label className={`forme-slider ${className}`} style={{ "--forme-slider-at": at * marks, "--forme-slider-wide": Math.max(1.6, marks / 6.5), "--forme-slider-color": color } as CSSProperties}>
      <span className="forme-slider-head">
        <span>{label}</span>
        <output>{format(current)}</output>
      </span>
      <span className="forme-slider-scale">
        {Array.from({ length: marks + 1 }, (_, i) => (
          <i key={i} aria-hidden="true" data-lit={i <= at * marks + 0.001 || undefined} style={{ "--forme-slider-i": i } as CSSProperties} />
        ))}
        <input
          type="range"
          name={name}
          min={min}
          max={max}
          step={step}
          value={current}
          aria-valuetext={format(current)}
          onChange={(e) => {
            const next = Number(e.target.value);
            setOwn(next);
            onChange?.(next);
          }}
        />
      </span>
    </label>
  );
}
