"use client";
import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import "./activity-grid.css";

export interface ActivityDay {
  /** ISO date, such as 2026-03-14. */
  date: string;
  count: number;
}
/** A year of days as a field of dots: the more you did, the larger the dot. Arrow keys read out each day. */
export function ActivityGrid({
  days,
  label = "Activity",
  unit = "contributions",
  color = "#2e9a57",
  locale = "en-US",
  className = "",
}: {
  days: ActivityDay[];
  label?: string;
  unit?: string;
  color?: string;
  locale?: string;
  className?: string;
}) {
  const [at, setAt] = useState<number | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  // Too long to fit? Open on the latest days, and keep the one being read in view.
  useEffect(() => {
    grid.current!.scrollLeft = grid.current!.scrollWidth;
  }, [days.length]);
  const read = (i: number) => {
    setAt(i);
    const box = grid.current!;
    const day = box.children[i] as HTMLElement;
    const room = box.clientWidth - day.offsetWidth * 3;
    box.scrollLeft = Math.max(day.offsetLeft - room, Math.min(day.offsetLeft - day.offsetWidth * 2, box.scrollLeft));
  };
  const most = Math.max(1, ...days.map((d) => d.count));
  const total = days.reduce((sum, d) => sum + d.count, 0);
  // Read as UTC, so a plain date never slips a day in western time zones.
  const lead = days.length ? new Date(`${days[0].date}T00:00:00Z`).getUTCDay() : 0;
  const format = new Intl.DateTimeFormat(locale, { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
  const say = (i: number) => `${days[i].count.toLocaleString(locale)} ${unit} on ${format.format(new Date(`${days[i].date}T00:00:00Z`))}`;
  const last = Math.max(0, days.length - 1);
  return (
    <div className={`forme-activity ${className}`} style={{ "--forme-activity": color } as CSSProperties}>
      <div
        ref={grid}
        className="forme-activity-grid"
        role="slider"
        tabIndex={0}
        aria-label={`${label}, by day`}
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={at ?? last}
        aria-valuetext={days.length ? say(at ?? last) : "No data"}
        onPointerLeave={() => setAt(null)}
        onBlur={() => setAt(null)}
        onPointerOver={(e) => {
          const day = (e.target as HTMLElement).dataset.day;
          if (day) setAt(Number(day));
        }}
        onKeyDown={(e) => {
          const by = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7, Home: -last, End: last }[e.key];
          if (by === undefined) return;
          e.preventDefault();
          if (days.length) read(Math.max(0, Math.min(last, (at ?? last) + by)));
        }}
      >
        {days.map((day, i) => (
          <i
            key={day.date}
            data-day={i}
            data-at={i === at || undefined}
            style={{ gridRowStart: i ? undefined : lead + 1, "--forme-activity-size": day.count ? 0.34 + 0.66 * Math.sqrt(day.count / most) : 0 } as CSSProperties}
          />
        ))}
      </div>
      <p aria-hidden="true">{at === null ? `${total.toLocaleString(locale)} ${unit}` : say(at)}</p>
    </div>
  );
}
