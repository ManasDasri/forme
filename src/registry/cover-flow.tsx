"use client";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import "./cover-flow.css";

/** Covers that turn to face you as they reach the middle. Native scrolling underneath. */
export function CoverFlow({
  label,
  items,
  start = 0,
  size = 190,
  className = "",
}: {
  label: string;
  items: { id: string; title: string; cover: ReactNode }[];
  start?: number;
  size?: number;
  className?: string;
}) {
  const rail = useRef<HTMLUListElement>(null);
  const step = size * 0.62;
  const [at, setAt] = useState(start);
  const [near, setNear] = useState(start);
  useEffect(() => {
    rail.current!.scrollLeft = start * step;
  }, [start, step]);
  const go = (i: number) => {
    const smooth = !matchMedia("(prefers-reduced-motion:reduce)").matches;
    rail.current!.scrollTo({ left: Math.max(0, Math.min(items.length - 1, i)) * step, behavior: smooth ? "smooth" : "auto" });
  };
  return (
    <div role="group" aria-label={label} className={`forme-flow ${className}`} style={{ "--forme-flow-size": `${size}px`, "--forme-flow-step": `${step}px` } as CSSProperties}>
      <ul
        ref={rail}
        tabIndex={0}
        aria-label={`${label}, scroll with arrow keys`}
        onScroll={(e) => {
          const next = e.currentTarget.scrollLeft / step;
          setAt(next);
          setNear(Math.max(0, Math.min(items.length - 1, Math.round(next))));
        }}
        onKeyDown={(e) => {
          const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
          if (!by) return;
          e.preventDefault();
          go(near + by);
        }}
      >
        {items.map((item, i) => {
          const away = Math.max(-1, Math.min(1, i - at));
          return (
            <li key={item.id} aria-label={item.title} aria-current={i === near || undefined} style={{ zIndex: 50 - Math.round(Math.abs(i - at) * 4) }} onClick={() => go(i)}>
              <div style={{ transform: `translateX(${away * 24}%) translateZ(${-Math.abs(away) * 90}px) rotateY(${away * -58}deg)` }}>{item.cover}</div>
            </li>
          );
        })}
      </ul>
      <p aria-live="polite">{items[near]?.title}</p>
    </div>
  );
}
