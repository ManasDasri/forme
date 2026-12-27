"use client";
import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import "./wheel-picker.css";

const ROW = 40;
function Wheel({ label, options, start, onChange }: { label: string; options: string[]; start: number; onChange: (index: number) => void }) {
  const list = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(start);
  const [top, setTop] = useState(start * ROW);
  const drag = useRef<{ y: number; top: number; moved: boolean } | null>(null);
  useEffect(() => {
    list.current!.scrollTop = start * ROW;
  }, [start]);
  const go = (i: number) => {
    const smooth = !matchMedia("(prefers-reduced-motion:reduce)").matches;
    list.current!.scrollTo({ top: Math.max(0, Math.min(options.length - 1, i)) * ROW, behavior: smooth ? "smooth" : "auto" });
  };
  const release = () => {
    const held = drag.current;
    drag.current = null;
    if (!held?.moved) return;
    go(Math.round(list.current!.scrollTop / ROW));
    // Snapping comes back once the glide is over, or it would cut the glide short.
    setTimeout(() => delete list.current?.dataset.drag, 350);
  };
  return (
    <div
      ref={list}
      className="forme-wheel"
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={options.length - 1}
      aria-valuenow={index}
      aria-valuetext={options[index]}
      onScroll={(e) => {
        setTop(e.currentTarget.scrollTop);
        const next = Math.max(0, Math.min(options.length - 1, Math.round(e.currentTarget.scrollTop / ROW)));
        if (next === index) return;
        setIndex(next);
        onChange(next);
      }}
      onPointerDown={(e) => {
        // Touch already scrolls natively; this adds dragging for a mouse.
        if (e.pointerType === "mouse" && !e.button) drag.current = { y: e.clientY, top: e.currentTarget.scrollTop, moved: false };
      }}
      onPointerMove={(e) => {
        const held = drag.current;
        if (!held) return;
        if (!held.moved) {
          if (Math.abs(e.clientY - held.y) < 4) return;
          held.moved = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          e.currentTarget.dataset.drag = "";
        }
        e.currentTarget.scrollTop = held.top - (e.clientY - held.y);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={release}
      onKeyDown={(e) => {
        const by = { ArrowDown: 1, ArrowUp: -1, PageDown: 5, PageUp: -5, Home: -options.length, End: options.length }[e.key];
        if (by === undefined) return;
        e.preventDefault();
        go(index + by);
      }}
    >
      {options.map((option, i) => {
        // Position on the drum, in rows away from the middle.
        const away = Math.max(-3, Math.min(3, i - top / ROW));
        return (
          <div
            key={option}
            aria-hidden="true"
            data-on={i === index || undefined}
            onClick={() => go(i)}
            style={{ transform: `rotateX(${away * -24}deg) scale(${1 - Math.abs(away) * 0.05})`, opacity: 1 - Math.abs(away) * 0.3 } as CSSProperties}
          >
            {option}
          </div>
        );
      })}
    </div>
  );
}

export interface WheelColumn {
  label: string;
  options: string[];
  defaultIndex?: number;
}
/** Drum pickers that spin and settle on a value. One column or several side by side. */
export function WheelPicker({
  label,
  columns,
  onChange,
  className = "",
}: {
  label: string;
  columns: WheelColumn[];
  onChange?: (values: string[]) => void;
  className?: string;
}) {
  const chosen = useRef(columns.map((c) => c.defaultIndex ?? 0));
  return (
    <div role="group" aria-label={label} className={`forme-wheels ${className}`}>
      {columns.map((column, i) => (
        <Wheel
          key={column.label}
          label={column.label}
          options={column.options}
          start={column.defaultIndex ?? 0}
          onChange={(index) => {
            chosen.current[i] = index;
            onChange?.(columns.map((c, n) => c.options[chosen.current[n]]));
          }}
        />
      ))}
    </div>
  );
}
