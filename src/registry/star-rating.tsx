"use client";
import type { CSSProperties } from "react";
import { useId, useRef, useState } from "react";
import "./star-rating.css";

/** Five radios drawn as stars. Tap one, or slide across them. Press the same star again to clear. */
export function StarRating({
  label,
  count = 5,
  value,
  defaultValue = 0,
  onChange,
  names = ["Poor", "Fair", "Good", "Great", "Outstanding"],
  name,
  className = "",
}: {
  label: string;
  count?: number;
  value?: number;
  defaultValue?: number;
  /** Receives 1 and up, or 0 when cleared. */
  onChange?: (value: number) => void;
  names?: string[];
  name?: string;
  className?: string;
}) {
  const group = useId();
  const [own, setOwn] = useState(defaultValue);
  const [hover, setHover] = useState(0);
  const chosen = value ?? own;
  const shown = hover || chosen;
  // The wave runs outward from the last star that was lit.
  const [wave, setWave] = useState({ from: shown, to: shown });
  if (wave.to !== shown) setWave({ from: wave.to, to: shown });
  const [sliding, setSliding] = useState(false);
  const slide = useRef<{ x: number; moved: boolean } | null>(null);
  const row = useRef<HTMLDivElement>(null);
  const set = (n: number) => {
    if (n === chosen) return;
    setOwn(n);
    onChange?.(n);
  };
  const under = (x: number) => {
    const r = row.current!.getBoundingClientRect();
    return Math.max(1, Math.min(count, Math.ceil(((x - r.left) / r.width) * count)));
  };
  return (
    <fieldset className={`forme-stars ${className}`} onPointerLeave={() => setHover(0)}>
      <legend>{label}</legend>
      <div
        ref={row}
        data-sliding={sliding || undefined}
        onPointerDown={(e) => {
          if (!e.button) slide.current = { x: e.clientX, moved: false };
        }}
        onPointerMove={(e) => {
          const held = slide.current;
          if (!held || (!held.moved && Math.abs(e.clientX - held.x) < 8)) return;
          if (!held.moved) e.currentTarget.setPointerCapture(e.pointerId);
          held.moved = true;
          setSliding(true);
          setHover(under(e.clientX));
        }}
        onPointerUp={(e) => {
          setSliding(false);
          if (slide.current?.moved) {
            set(under(e.clientX));
            setHover(0);
          } else slide.current = null;
        }}
        onPointerCancel={() => {
          slide.current = null;
          setSliding(false);
          setHover(0);
        }}
        onClickCapture={(e) => {
          // The click that ends a slide has already been counted.
          if (slide.current?.moved) e.preventDefault();
          slide.current = null;
        }}
      >
        {Array.from({ length: count }, (_, i) => i + 1).map((n) => (
          <label
            key={n}
            data-on={n <= shown || undefined}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHover(n)}
            style={{ "--forme-stars-i": Math.max(0, n > wave.from ? n - wave.from - 1 : wave.from - n) } as CSSProperties}
          >
            <input
              type="radio"
              name={name || group}
              value={n}
              checked={n === chosen}
              aria-label={`${n} of ${count}${names[n - 1] ? `, ${names[n - 1]}` : ""}`}
              onChange={() => set(n)}
              onClick={() => {
                if (n !== chosen) return;
                set(0);
                setHover(0);
              }}
            />
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2.8c.5 0 .9.3 1.1.7l2.3 4.8 5.2.7c1 .1 1.4 1.4.7 2.1l-3.8 3.6 1 5.2c.1 1-.9 1.8-1.8 1.3L12 18.7l-4.7 2.5c-.9.5-1.9-.3-1.8-1.3l1-5.2-3.8-3.6c-.7-.7-.3-2 .7-2.1l5.2-.7 2.3-4.8c.2-.4.6-.7 1.1-.7Z" />
            </svg>
          </label>
        ))}
      </div>
      <p aria-hidden="true">{names[shown - 1] || "\u00a0"}</p>
    </fieldset>
  );
}
