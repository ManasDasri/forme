"use client";
import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import "./shimmer-text.css";

/** What is happening right now. Ink runs through the letters while it works; change the text and the next step rolls in. */
export function ShimmerText({
  children,
  done = false,
  className = "",
}: {
  children: ReactNode;
  /** The work is finished: the letters settle and a tick draws itself in front. */
  done?: boolean;
  className?: string;
}) {
  // Text alone can run letter by letter. Anything richer pulses as one.
  const text = typeof children === "string" || typeof children === "number" ? String(children) : null;
  const [[last, now, turn], change] = useState<[string | null, string | null, number]>([null, text, 0]);
  if (text !== now) change([now, text, turn + 1]);
  const letters = text === null ? [] : [...text];
  return (
    <span
      role="status"
      className={`forme-shimmer ${className}`}
      data-done={done || undefined}
      style={{ "--forme-shimmer-time": `${1200 + letters.length * 45}ms` } as CSSProperties}
    >
      {done && (
        <svg className="forme-shimmer-tick" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m4.500 12.800 5 5L19.500 7" pathLength="1" />
        </svg>
      )}
      {text === null ? (
        <span className="forme-shimmer-letter">{children}</span>
      ) : (
        <span className="forme-shimmer-room">
          <span className="forme-shimmer-sr">{text}</span>
          {last !== null && (
            <span key={`out-${turn}`} className="forme-shimmer-line is-old" aria-hidden="true">
              {last}
            </span>
          )}
          <span key={turn} className="forme-shimmer-line" data-new={turn > 0 || undefined} aria-hidden="true">
            {letters.map((letter, i) => (
              <span key={i} className="forme-shimmer-letter" style={{ "--forme-shimmer-wait": `${i * 45}ms` } as CSSProperties}>
                {letter}
              </span>
            ))}
          </span>
        </span>
      )}
    </span>
  );
}
