"use client";
import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import "./number-ticker.css";

/** Figures on little wheels. They roll up when scrolled into view, and later only the digits that changed turn. */
export function NumberTicker({
  value,
  duration = 1200,
  locale = "en-US",
  format,
  className = "",
}: {
  value: number;
  /** Milliseconds for the slowest wheel. */
  duration?: number;
  locale?: string;
  format?: Intl.NumberFormatOptions;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setSeen(true);
      observer.disconnect();
    });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  const text = new Intl.NumberFormat(locale, format).format(value);
  const all = [...text];
  // Counted from the right, so the units stay the units when a number grows.
  const wheels = all.filter((c) => /\d/.test(c)).length;
  let n = 0;
  return (
    <span ref={ref} className={`forme-ticker ${className}`}>
      <span className="forme-ticker-sr">{text}</span>
      <span aria-hidden="true">
        {all.map((char, i) => {
          const place = all.length - i;
          if (!/\d/.test(char))
            return (
              <span key={`${place}${char}`} className="forme-ticker-mark">
                {char}
              </span>
            );
          const order = n++;
          return (
            <span
              key={place}
              className="forme-ticker-wheel"
              style={
                {
                  "--forme-ticker-digit": seen ? char : 0,
                  // The wheels stop one after another, units last.
                  "--forme-ticker-time": `${Math.round(duration * (0.6 + (0.4 * (order + 1)) / wheels))}ms`,
                } as CSSProperties
              }
            >
              <span className="forme-ticker-room">0</span>
              <span className="forme-ticker-strip">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
