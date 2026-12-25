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
  const spread = (x: number | null, y = 0) => {
    const letters = [...root.current!.querySelectorAll<HTMLElement>("i")];
    // Read every position before writing any style, so the browser lays out once.
    const boxes = x === null ? [] : letters.map((l) => l.getBoundingClientRect());
    letters.forEach((letter, i) => {
      const b = boxes[i];
      const far = b && x !== null ? Math.hypot(b.left + b.width / 2 - x, (b.top + b.height / 2 - y) * 0.8) / radius : 9;
      letter.style.fontVariationSettings = settings(Math.exp(-far * far * 1.6));
    });
  };
  return (
    <Tag className={`forme-near ${className}`}>
      <span className="forme-near-sr">{text}</span>
      <span ref={root} className="forme-near-text" aria-hidden="true" onPointerMove={(e) => spread(e.clientX, e.clientY)} onPointerLeave={() => spread(null)}>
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
