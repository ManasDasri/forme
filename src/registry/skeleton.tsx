"use client";
import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import "./skeleton.css";

/** A placeholder block with a soft light over it. Compose several to sketch the content that is loading. */
export function Skeleton({
  width = "100%",
  height = 14,
  radius = 8,
  className = "",
  style,
}: {
  width?: number | string;
  height?: number | string;
  radius?: number | string;
  className?: string;
  style?: CSSProperties;
}) {
  return <span aria-hidden="true" className={`forme-skeleton ${className}`} style={{ width, height, borderRadius: radius, ...style }} />;
}
/**
 * Lays one sheet of light over all the blocks inside, and speaks once for the lot.
 * Pass the real content as `ready` when it arrives and the same light uncovers it.
 */
export function SkeletonGroup({
  label = "Loading",
  ready,
  delay = 120,
  children,
}: {
  label?: string;
  children: ReactNode;
  /** The loaded content. Leave it empty while you wait. */
  ready?: ReactNode;
  /** Milliseconds before anything shows, so quick loads never flash. */
  delay?: number;
}) {
  const root = useRef<HTMLDivElement>(null);
  const loaded = ready !== undefined && ready !== null && ready !== false;
  // Content that was there from the start has nothing to uncover.
  const [waited, setWaited] = useState(!loaded);
  if (!loaded && !waited) setWaited(true);
  // Tell each block where it sits, so the light crosses them as one surface.
  useLayoutEffect(() => {
    if (loaded) return;
    const node = root.current!;
    const measure = () => {
      const box = node.getBoundingClientRect();
      const zoom = box.width / node.offsetWidth || 1;
      node.style.setProperty("--forme-skeleton-room", `${node.offsetWidth}px`);
      for (const block of node.querySelectorAll<HTMLElement>(".forme-skeleton"))
        block.style.setProperty("--forme-skeleton-x", `${(block.getBoundingClientRect().left - box.left) / zoom}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [loaded]);
  return (
    <div
      ref={root}
      role={loaded ? undefined : "status"}
      aria-label={loaded ? undefined : label}
      aria-busy={!loaded}
      className="forme-skeleton-group"
      style={{ "--forme-skeleton-delay": `${delay}ms` } as CSSProperties}
    >
      {loaded && (
        <div className="forme-skeleton-ready" data-uncover={waited || undefined}>
          {ready}
        </div>
      )}
      {waited && (
        <div className="forme-skeleton-blocks" inert={loaded} data-leaving={loaded || undefined} onAnimationEnd={(e) => e.target === e.currentTarget && loaded && setWaited(false)}>
          {children}
        </div>
      )}
    </div>
  );
}
