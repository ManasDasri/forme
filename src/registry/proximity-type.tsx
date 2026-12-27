"use client";
import type { ElementType } from "react";
import { useRef } from "react";
import "./proximity-type.css";

/** Letters that swell as the pointer comes close. Needs a variable font; others simply stay still. */
export function ProximityType({
  text,
  as: Tag = "p",
  from = { wght: 400, wdth: 75 },
  to = { wght: 700, wdth: 100 },
  radius = 150,
  className = "",
}: {
  text: string;
  as?: ElementType;
  /** Font axes at rest, and right under the pointer. Use the axes your font has. */
  from?: Record<string, number>;
  to?: Record<string, number>;
  radius?: number;
  className?: string;
}) {
  const root = useRef<HTMLSpanElement>(null);
  const settings = (near: number) =>
    Object.keys(from)
      .map((axis) => `"${axis}" ${(from[axis] + ((to[axis] ?? from[axis]) - from[axis]) * near).toFixed(1)}`)
      .join(", ");
  const lines = useRef<{ line: number[]; growth: number[]; room: number[] }>({ line: [], growth: [], room: [] });
  // On arrival, find how much each letter can swell and how much room its line has left,
  // so a full line swells less instead of breaking onto the next one.
  const measure = () => {
    const box = root.current!;
    const letters = [...box.querySelectorAll<HTMLElement>("i")];
    const widths = (near: number) => {
      for (const l of letters) {
        l.style.transition = "none";
        l.style.fontVariationSettings = settings(near);
      }
      return letters.map((l) => l.offsetWidth);
    };
    const wide = widths(1);
    const rest = widths(0);
    const tops = letters.map((l) => l.offsetTop);
    const rows = [...new Set(tops)];
    lines.current = {
      line: tops.map((t) => rows.indexOf(t)),
      growth: wide.map((w, i) => w - rest[i]),
      room: rows.map((t) => {
        const row = letters.filter((_, i) => tops[i] === t);
        return box.clientWidth - (row[row.length - 1].offsetLeft + row[row.length - 1].offsetWidth - row[0].offsetLeft) - 2;
      }),
    };
    for (const l of letters) l.style.transition = "";
  };
  const spread = (x: number | null, y = 0) => {
    const letters = [...root.current!.querySelectorAll<HTMLElement>("i")];
    // Read every position before writing any style, so the browser lays out once.
    const boxes = x === null ? [] : letters.map((l) => l.getBoundingClientRect());
    const near = letters.map((_, i) => {
      const b = boxes[i];
      const far = b && x !== null ? Math.hypot(b.left + b.width / 2 - x, (b.top + b.height / 2 - y) * 0.8) / radius : 9;
      return Math.exp(-far * far * 1.6);
    });
    const { line, growth, room } = lines.current;
    const wanted = room.map((_, r) => near.reduce((sum, n, i) => (line[i] === r ? sum + n * Math.max(0, growth[i]) : sum), 0));
    letters.forEach((letter, i) => {
      const fit = wanted[line[i]] > room[line[i]] ? Math.max(0, room[line[i]]) / wanted[line[i]] : 1;
      letter.style.fontVariationSettings = settings(near[i] * fit);
    });
  };
  return (
    <Tag className={`forme-near ${className}`}>
      <span className="forme-near-sr">{text}</span>
      <span ref={root} className="forme-near-text" aria-hidden="true" onPointerEnter={measure} onPointerMove={(e) => spread(e.clientX, e.clientY)} onPointerLeave={() => spread(null)}>
        {text.split(" ").map((word, w) => (
          <span key={w}>
            {[...word].map((letter, i) => (
              <i key={i} style={{ fontVariationSettings: settings(0) }}>
                {letter}
              </i>
            ))}
          </span>
        ))}
      </span>
    </Tag>
  );
}
