"use client";
import type { ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import "./live-island.css";

/** A dark pill that reshapes itself around whatever it has to say. Change view and it morphs. */
export function LiveIsland({
  view,
  children,
  label = "Status",
  className = "",
}: {
  /** A name for the current content. Changing it triggers the morph. */
  view: string;
  children: ReactNode;
  label?: string;
  className?: string;
}) {
  const inner = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ width: number; height: number } | null>(null);
  // Measure what's inside, so the pill can animate between real sizes.
  useLayoutEffect(() => {
    const node = inner.current!;
    const measure = () => setBox({ width: node.offsetWidth, height: node.offsetHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <div role="status" aria-label={label} className={`forme-island ${className}`} style={box ?? undefined}>
      <div ref={inner} className="forme-island-inner">
        <div key={view} className="forme-island-view">
          {children}
        </div>
      </div>
    </div>
  );
}
