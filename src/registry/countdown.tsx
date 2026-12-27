"use client";
import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import "./countdown.css";

const parts = [
  ["Days", 864e5, Infinity],
  ["Hours", 36e5, 24],
  ["Minutes", 6e4, 60],
  ["Seconds", 1e3, 60],
] as const;
/** One card on a spindle: the old number folds down, and the new one is printed on its back. */
function Card({ text }: { text: string }) {
  const [[old, now], turn] = useState([text, text]);
  if (now !== text) turn([now, text]);
  return (
    <span className="forme-count-card" style={{ "--forme-count-digits": text.length } as CSSProperties}>
      <span className="is-top">{text}</span>
      <span className="is-bottom">{old}</span>
      <span key={text} className="forme-count-leaf" aria-hidden="true">
        <span className="is-top">{old}</span>
        <span className="is-bottom">{text}</span>
      </span>
    </span>
  );
}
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
  if (left === 0)
    return (
      <p role="status" className={`forme-count is-done ${className}`}>
        {doneLabel}
      </p>
    );
  const values = parts.map(([name, unit, wrap]) => [name, left === null ? "--" : String(Math.floor(left / unit) % wrap).padStart(2, "0")] as const);
  return (
    <div role="timer" aria-label={label} className={`forme-count ${className}`}>
      <span className="forme-count-sr">{left !== null && values.map(([name, text]) => `${Number(text)} ${name.toLowerCase()}`).join(", ")}</span>
      {values.map(([name, text]) => (
        <div key={name} aria-hidden="true">
          <Card text={text} />
          <small>{name}</small>
        </div>
      ))}
    </div>
  );
}
