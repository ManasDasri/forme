"use client";
import type { CSSProperties } from "react";
import { useState } from "react";
import "./number-stepper.css";

/** Plus and minus around digits that roll like an odometer. Arrow keys work on either button. */
export function NumberStepper({
  label,
  min = 0,
  max = 99,
  step = 1,
  value,
  defaultValue = min,
  onChange,
  className = "",
}: {
  label: string;
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  className?: string;
}) {
  const [own, setOwn] = useState(defaultValue);
  const current = value ?? own;
  const set = (next: number) => {
    const clamped = Math.max(min, Math.min(max, next));
    if (clamped === current) return;
    setOwn(clamped);
    onChange?.(clamped);
  };
  const digits = String(Math.abs(current)).split("").map(Number);
  return (
    <div
      role="group"
      aria-label={label}
      className={`forme-stepper ${className}`}
      onKeyDown={(e) => {
        if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
        e.preventDefault();
        set(current + (e.key === "ArrowUp" ? step : -step));
      }}
    >
      <button type="button" aria-label={`Fewer ${label.toLowerCase()}`} aria-disabled={current <= min} onClick={() => set(current - step)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 12h12" />
        </svg>
      </button>
      <span className="forme-stepper-value">
        <span className="forme-stepper-sr" role="status">
          {current}
        </span>
        <span aria-hidden="true">
          {current < 0 && "−"}
          {digits.map((digit, i) => (
            // Keyed from the right, so the ones column stays put when a new column appears.
            <span key={digits.length - i} className="forme-stepper-digit">
              <span style={{ "--forme-stepper-digit": digit } as CSSProperties}>
                {Array.from({ length: 10 }, (_, n) => (
                  <i key={n}>{n}</i>
                ))}
              </span>
            </span>
          ))}
        </span>
      </span>
      <button type="button" aria-label={`More ${label.toLowerCase()}`} aria-disabled={current >= max} onClick={() => set(current + step)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 6v12M6 12h12" />
        </svg>
      </button>
    </div>
  );
}
