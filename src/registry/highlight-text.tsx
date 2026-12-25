"use client";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import "./highlight-text.css";

/** A felt marker dragged under a phrase when it scrolls into view. Wraps across lines. */
export function HighlightText({
  children,
  color = "#ffd84a",
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  color?: string;
  /** Seconds to wait, for marking several phrases in turn. */
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [marked, setMarked] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setMarked(true);
        observer.disconnect();
      },
      { threshold: 0.6 },
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <mark
      ref={ref}
      className={`forme-highlight ${className}`}
      data-marked={marked || undefined}
      style={{ "--forme-highlight": color, "--forme-highlight-delay": `${delay}s` } as CSSProperties}
    >
      {children}
    </mark>
  );
}
