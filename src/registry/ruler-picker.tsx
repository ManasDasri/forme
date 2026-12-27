"use client";
import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import "./ruler-picker.css";

const GAP = 10;
/** A measuring tape you slide past a fixed needle. Good for weight, height, or a price. */
export function RulerPicker({
  label,
  min = 0,
  max = 100,
  step = 1,
  defaultValue = min,
  unit = "",
  major = 10,
  onChange,
  className = "",
}: {
  label: string;
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: number;
  unit?: string;
  /** A numbered mark every this many steps. */
  major?: number;
  onChange?: (value: number) => void;
  className?: string;
}) {
  const tape = useRef<HTMLDivElement>(null);
  const places = (String(step).split(".")[1] ?? "").length;
  const count = Math.round((max - min) / step);
  const start = Math.max(0, Math.min(count, Math.round((defaultValue - min) / step)));
  const [index, setIndex] = useState(start);
  const drag = useRef<{ x: number; left: number } | null>(null);
  const valueAt = (i: number) => Number((min + i * step).toFixed(places));
  useEffect(() => {
    tape.current!.scrollLeft = start * GAP;
  }, [start]);
  const go = (i: number) => {
    const smooth = !matchMedia("(prefers-reduced-motion:reduce)").matches;
    tape.current!.scrollTo({ left: Math.max(0, Math.min(count, i)) * GAP, behavior: smooth ? "smooth" : "auto" });
  };
  const release = () => {
    if (!drag.current) return;
    drag.current = null;
    delete tape.current!.dataset.drag;
    go(Math.round(tape.current!.scrollLeft / GAP));
  };
  return (
    <div className={`forme-ruler ${className}`} style={{ "--forme-ruler-gap": `${GAP}px` } as CSSProperties}>
      <span className="forme-ruler-label">{label}</span>
      <output>
        {valueAt(index).toFixed(places)}
        {unit && <small>{unit}</small>}
      </output>
      <div className="forme-ruler-window">
        <div
          ref={tape}
          className="forme-ruler-tape"
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={valueAt(index)}
          aria-valuetext={`${valueAt(index).toFixed(places)} ${unit}`.trim()}
          onScroll={(e) => {
            const next = Math.max(0, Math.min(count, Math.round(e.currentTarget.scrollLeft / GAP)));
            if (next === index) return;
            setIndex(next);
            onChange?.(valueAt(next));
          }}
          onPointerDown={(e) => {
            // Touch already scrolls natively; this adds dragging for a mouse.
            if (e.pointerType !== "mouse") return;
            e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft };
            e.currentTarget.dataset.drag = "";
          }}
          onPointerMove={(e) => {
            if (drag.current) e.currentTarget.scrollLeft = drag.current.left - (e.clientX - drag.current.x);
          }}
          onPointerUp={release}
          onPointerCancel={release}
          onKeyDown={(e) => {
            const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: major, PageDown: -major, Home: -count, End: count }[e.key];
            if (by === undefined) return;
            e.preventDefault();
            go(index + by);
          }}
        >
          <div className="forme-ruler-marks" style={{ width: count * GAP }}>
            {Array.from({ length: Math.floor(count / major) + 1 }, (_, i) => (
              <span key={i} style={{ left: i * major * GAP }}>
                {valueAt(i * major)}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
