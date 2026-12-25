"use client";
import type { CSSProperties, ReactNode } from "react";
import { useRef, useState } from "react";
import "./card-stack.css";

/** A deck you flick through. Throw the top card either way and it goes to the back. */
export function CardStack({
  label,
  children,
  onChange,
  className = "",
}: {
  label: string;
  children: ReactNode[];
  onChange?: (index: number) => void;
  className?: string;
}) {
  const count = children.length;
  const [top, setTop] = useState(0);
  const [leaving, setLeaving] = useState<{ index: number; way: number } | null>(null);
  const [drag, setDrag] = useState(0);
  const from = useRef<number | null>(null);
  const go = (way: number) => {
    if (count < 2 || leaving) return;
    const next = (top + 1) % count;
    from.current = null;
    setDrag(0);
    onChange?.(next);
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return setTop(next);
    setLeaving({ index: top, way });
    setTop(next);
  };
  const release = () => {
    if (from.current === null) return;
    if (Math.abs(drag) > 80) go(Math.sign(drag));
    from.current = null;
    setDrag(0);
  };
  return (
    <div role="group" aria-roledescription="card deck" aria-label={label} className={`forme-stack ${className}`}>
      <div className="forme-stack-cards">
        {children.map((child, i) => {
          const depth = (i - top + count) % count;
          const away = leaving?.index === i;
          return (
            <div
              key={i}
              className="forme-stack-card"
              inert={depth !== 0}
              data-away={away || undefined}
              data-held={(depth === 0 && from.current !== null) || undefined}
              style={
                {
                  "--forme-stack-depth": Math.min(depth, 3),
                  "--forme-stack-x": `${away ? 0 : depth === 0 ? drag : 0}px`,
                  "--forme-stack-way": leaving?.way ?? 1,
                  zIndex: away ? count + 1 : count - depth,
                } as CSSProperties
              }
              onAnimationEnd={(e) => e.target === e.currentTarget && setLeaving(null)}
              onPointerDown={(e) => {
                if (depth || (e.target as Element).closest("a,button,input")) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                from.current = e.clientX;
              }}
              onPointerMove={(e) => from.current !== null && setDrag(e.clientX - from.current)}
              onPointerUp={release}
              onPointerCancel={release}
            >
              {child}
            </div>
          );
        })}
      </div>
      <button type="button" onClick={() => go(1)}>
        Next card
        <span aria-live="polite">
          {top + 1} of {count}
        </span>
      </button>
    </div>
  );
}
