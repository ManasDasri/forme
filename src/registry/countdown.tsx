"use client";
import { useEffect, useState } from "react";
import "./countdown.css";

const parts = [
  ["Days", 864e5, Infinity],
  ["Hours", 36e5, 24],
  ["Minutes", 6e4, 60],
  ["Seconds", 1e3, 60],
] as const;
/** Time left until a date, on cards that turn over. */
export function Countdown({
  to,
  label = "Time left",
  doneLabel = "It's here",
  onDone,
  className = "",
}: {
  /** A Date, a timestamp, or an ISO string. */
  to: Date | number | string;
  label?: string;
  doneLabel?: string;
  onDone?: () => void;
  className?: string;
}) {
  const goal = new Date(to).getTime();
  // Null until mounted: the server can't know the visitor's clock.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    let id: ReturnType<typeof setTimeout>;
    const tick = () => {
      const time = Date.now();
      setNow(time);
      if (time >= goal) return onDone?.();
      // Wake on the next whole second left, so the display never skips one.
      id = setTimeout(tick, ((goal - time) % 1000) + 5);
    };
    tick();
    return () => clearTimeout(id);
    // onDone is read when it fires; a new function each render shouldn't restart the clock.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goal]);
  const left = now === null ? null : Math.max(0, goal - now);
  if (left === 0) return <p className={`forme-count is-done ${className}`}>{doneLabel}</p>;
  return (
    <div role="timer" aria-label={label} className={`forme-count ${className}`}>
      {parts.map(([name, unit, wrap]) => {
        const text = left === null ? "--" : String(Math.floor(left / unit) % wrap).padStart(2, "0");
        return (
          <div key={name}>
            <span className="forme-count-card">
              <span key={text}>{text}</span>
            </span>
            <small>{name}</small>
          </div>
        );
      })}
    </div>
  );
}
