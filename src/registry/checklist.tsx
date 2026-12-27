"use client";
import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import "./checklist.css";

/** One pen stroke for each line the text wraps to, as long as that line. */
function Strokes() {
  const box = useRef<HTMLSpanElement>(null);
  const [lines, setLines] = useState([1]);
  useEffect(() => {
    const text = box.current!.parentElement!;
    const measure = () => {
      const range = document.createRange();
      range.selectNode(text.firstChild!);
      const whole = text.getBoundingClientRect().width || 1;
      const next = [...range.getClientRects()].map((r) => Math.min(1, r.width / whole));
      if (next.length) setLines((old) => (old.join() === next.join() ? old : next));
    };
    const watch = new ResizeObserver(measure);
    watch.observe(text);
    return () => watch.disconnect();
  }, []);
  return (
    <span ref={box} className="forme-checklist-strokes" aria-hidden="true">
      {lines.map((length, i) => (
        <svg key={i} viewBox="0 0 200 26" preserveAspectRatio="none" style={{ width: `calc(${length * 100}% + ${(1 - length) * 10}px)`, "--forme-checklist-line": i } as CSSProperties}>
          <path pathLength={1} d="M1 14C30 10 52 16 84 12.5S142 14.5 199 11" />
        </svg>
      ))}
    </span>
  );
}

/** A to-do list where done items get a proper pen stroke through them. */
export function Checklist({
  label,
  items,
  defaultDone = [],
  onChange,
  className = "",
}: {
  label: string;
  items: string[];
  defaultDone?: string[];
  onChange?: (done: string[]) => void;
  className?: string;
}) {
  const [done, setDone] = useState(defaultDone);
  return (
    <fieldset className={`forme-checklist ${className}`}>
      <legend>
        {label}
        <span>
          {done.length} of {items.length}
        </span>
      </legend>
      {items.map((item) => (
        <label key={item}>
          <input
            type="checkbox"
            checked={done.includes(item)}
            onChange={(e) => {
              const next = e.target.checked ? [...done, item] : done.filter((d) => d !== item);
              setDone(next);
              onChange?.(next);
            }}
          />
          <svg viewBox="0 0 26 26" aria-hidden="true">
            <path className="is-box" d="M6.5 3.2c5-.6 9.6-.5 13.700.1 1.500.2 2.5 1.2 2.7 2.700.5 4.300.5 8.9 0 13.7-.2 1.5-1.2 2.6-2.7 2.8-4.500.6-9.200.6-14 0-1.5-.2-2.5-1.2-2.7-2.7-.6-4.6-.6-9.2 0-13.900.2-1.5 1.5-2.5 3-2.7Z" />
            <path className="is-tick" pathLength={1} d="M7 13.5c1.7 1.3 3 2.8 4 4.7C13.7 13 17 8.5 23.5 3.5" />
          </svg>
          <span>
            {item}
            <Strokes />
          </span>
        </label>
      ))}
    </fieldset>
  );
}
