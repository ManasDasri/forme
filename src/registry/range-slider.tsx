"use client";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import { useEffect, useId, useRef, useState } from "react";
import "./range-slider.css";

export type Range = [low: number, high: number];

/** Two handles over a picture of what is out there, with a live count of what is left between them. */
export function RangeSlider({
  label,
  data,
  min,
  max,
  step = 1,
  value,
  defaultValue = [min, max],
  onChange,
  unit = "",
  summary = (count) => `${count} match`,
  name,
  className = "",
}: {
  label: string;
  /** One number per thing, such as every price. The bars and the count come from it. */
  data: number[];
  min: number;
  max: number;
  step?: number;
  value?: Range;
  defaultValue?: Range;
  onChange?: (value: Range) => void;
  /** Goes before each number, such as €. */
  unit?: string;
  /** Words for how many are inside the range. */
  summary?: (count: number) => string;
  /** Submits as name-min and name-max. */
  name?: string;
  className?: string;
}) {
  const id = useId();
  const plot = useRef<HTMLDivElement>(null);
  const held = useRef<0 | 1 | null>(null);
  const unsure = useRef<number | null>(null);
  const [own, setOwn] = useState<Range>(defaultValue);
  const [dragging, setDragging] = useState<0 | 1 | null>(null);
  const [draft, setDraft] = useState<[string | null, string | null]>([null, null]);
  const now = value ?? own;
  const share = (n: number) => ((Math.max(min, Math.min(max, n)) - min) / (max - min)) * 100;
  const round = (n: number) => Number((min + Math.round((n - min) / step) * step).toFixed(6));

  // Each handle stops one step short of the other, so they can never cross or trap each other.
  const move = (side: 0 | 1, to: number) => {
    const n = side ? Math.max(now[0] + step, Math.min(max, round(to))) : Math.min(now[1] - step, Math.max(min, round(to)));
    if (n === now[side]) return;
    const next: Range = side ? [now[0], n] : [n, now[1]];
    setOwn(next);
    onChange?.(next);
  };
  const bins = 32;
  const bars = Array<number>(bins).fill(0);
  for (const n of data) if (n >= min && n <= max) bars[Math.min(bins - 1, Math.floor(((n - min) / (max - min)) * bins))]++;
  const tallest = Math.max(1, ...bars);
  const count = data.filter((n) => n >= now[0] && n <= now[1]).length;

  const take = (side: 0 | 1) => {
    held.current = side;
    plot.current!.querySelectorAll("input")[side].focus({ preventScroll: true });
    plot.current!.dataset.quiet = "";
  };
  const grab = (e: PointerEvent) => {
    if (e.button) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraft([null, null]);
    const box = plot.current!.getBoundingClientRect();
    const at = ((e.clientX - box.left) / box.width) * 100;
    const [low, high] = [share(now[0]), share(now[1])];
    const near = (Math.abs(at - low) * box.width) / 100 < 20 || (Math.abs(at - high) * box.width) / 100 < 20;
    // When the handles overlap, wait and see which way the drag goes.
    if (near && ((high - low) * box.width) / 100 < 32) return void (unsure.current = e.clientX);
    take(Math.abs(at - low) < Math.abs(at - high) ? 0 : 1);
    if (!near) drag(e, false);
  };
  const drag = (e: PointerEvent, moving = true) => {
    if (unsure.current !== null && Math.abs(e.clientX - unsure.current) > 2) {
      take(e.clientX < unsure.current ? 0 : 1);
      unsure.current = null;
    }
    if (held.current === null) return;
    const box = plot.current!.getBoundingClientRect();
    if (moving) setDragging(held.current);
    move(held.current, min + ((e.clientX - box.left) / box.width) * (max - min));
  };
  const drop = () => {
    held.current = unsure.current = null;
    setDragging(null);
  };
  useEffect(() => {
    const form = plot.current?.querySelector("input")?.form;
    const reset = () => {
      setOwn(defaultValue);
      setDraft([null, null]);
    };
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, [defaultValue[0], defaultValue[1]]);

  const commit = (side: 0 | 1) => {
    const n = Number(draft[side]?.replace(",", ".").replace(/[^\d.-]/g, "") || NaN);
    if (draft[side]?.trim() && !Number.isNaN(n)) move(side, n);
    setDraft([null, null]);
  };
  const names = [`Lowest ${label.toLowerCase()}`, `Highest ${label.toLowerCase()}`];
  const shape = (lit: boolean) => (
    <div className="forme-range-bars" data-lit={lit || undefined}>
      {bars.map((n, i) => (
        <i key={i} style={{ height: `${n ? 6 + (n / tallest) * 94 : 0}%` }} />
      ))}
    </div>
  );
  return (
    <div
      className={`forme-range ${className}`}
      role="group"
      aria-labelledby={`${id}-label`}
      data-dragging={dragging !== null || undefined}
      style={{ "--forme-range-low": share(now[0]), "--forme-range-high": share(now[1]) } as CSSProperties}
    >
      <div className="forme-range-head">
        <span id={`${id}-label`}>{label}</span>
        <span>{summary(count)}</span>
      </div>
      <div className="forme-range-plot" onPointerDown={grab} onPointerMove={(e) => drag(e)} onPointerUp={drop} onPointerCancel={drop}>
        <div ref={plot} className="forme-range-track">
          <div aria-hidden="true">
            {shape(false)}
            {shape(true)}
          </div>
          {([0, 1] as const).map((side) => (
            <div key={side} className="forme-range-rail" data-side={side} data-held={dragging === side || undefined}>
              <input
                type="range"
                aria-label={names[side]}
                aria-valuetext={`${unit}${now[side]}, ${summary(count)}`}
                name={name && `${name}-${side ? "max" : "min"}`}
                min={min}
                max={max}
                step={step}
                value={now[side]}
                onKeyDown={() => delete plot.current!.dataset.quiet}
                onBlur={() => delete plot.current!.dataset.quiet}
                onChange={(e) => move(side, Number(e.target.value))}
              />
              <span className="forme-range-thumb" />
            </div>
          ))}
        </div>
      </div>
      <div className="forme-range-ends">
        {([0, 1] as const).map((side) => (
          <label key={side}>
            <span>{side ? "To" : "From"}</span>
            <span className="forme-range-number">
              {unit}
              <input
                type="text"
                inputMode="decimal"
                autoComplete="off"
                aria-label={`${side ? "To" : "From"}, ${names[side].toLowerCase()}`}
                size={Math.max(2, String(max).length)}
                value={draft[side] ?? now[side]}
                onFocus={(e) => e.target.select()}
                onChange={(e) => setDraft(side ? [null, e.target.value] : [e.target.value, null])}
                onBlur={() => commit(side)}
                onKeyDown={(e: KeyboardEvent) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    commit(side);
                  } else if (e.key === "Escape" && draft[side] !== null) {
                    e.stopPropagation();
                    setDraft([null, null]);
                  } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                    e.preventDefault();
                    setDraft([null, null]);
                    move(side, now[side] + (e.key === "ArrowUp" ? step : -step));
                  }
                }}
              />
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}
