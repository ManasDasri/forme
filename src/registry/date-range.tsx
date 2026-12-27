"use client";
import { useEffect, useRef, useState } from "react";
import "./date-range.css";

export interface DateRangeValue {
  start: Date | null;
  end: Date | null;
}
const day = (y: number, m: number, d: number) => new Date(y, m, d);
const same = (a: Date | null, b: Date | null) => !!a && !!b && a.toDateString() === b.toDateString();
/** A calendar for picking a start and an end. The range previews as you move, by pointer or arrow keys. */
export function DateRange({
  defaultValue = { start: null, end: null },
  defaultMonth,
  weekStartsOn = 1,
  locale = "en-US",
  onChange,
  className = "",
}: {
  defaultValue?: DateRangeValue;
  defaultMonth?: Date;
  /** 0 is Sunday, 1 is Monday. */
  weekStartsOn?: 0 | 1;
  locale?: string;
  onChange?: (value: DateRangeValue) => void;
  className?: string;
}) {
  const grid = useRef<HTMLDivElement>(null);
  const [range, setRange] = useState(defaultValue);
  const known = defaultMonth ?? defaultValue.start;
  const [month, setMonth] = useState(() => known ?? day(2024, 0, 1));
  const [cursor, setCursor] = useState(() => defaultValue.start ?? month);
  const [preview, setPreview] = useState<Date | null>(null);
  const [today, setToday] = useState<Date | null>(null);
  const moved = useRef(false);
  // Read today's date after mount, so server and browser markup agree.
  // With no month given, the calendar holds its space unseen until then.
  useEffect(() => {
    const now = new Date();
    setToday(now);
    if (known) return;
    setMonth(now);
    setCursor(now);
  }, []);
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  }, [cursor]);
  const year = month.getFullYear(),
    index = month.getMonth();
  const lead = (day(year, index, 1).getDay() - weekStartsOn + 7) % 7;
  const total = day(year, index + 1, 0).getDate();
  const focusDay = cursor.getFullYear() === year && cursor.getMonth() === index ? cursor : day(year, index, 1);
  const far = range.end ?? (range.start && preview);
  const low = range.start && far && far < range.start ? far : range.start;
  const high = range.start && far && far < range.start ? range.start : far;
  const pick = (date: Date) => {
    const next =
      !range.start || range.end
        ? { start: date, end: null }
        : date < range.start
          ? { start: date, end: range.start }
          : { start: range.start, end: date };
    setRange(next);
    setCursor(date);
    onChange?.(next);
  };
  const turn = (by: number) => setMonth(day(year, index + by, 1));
  const long = new Intl.DateTimeFormat(locale, { dateStyle: "full" });
  const nights = range.start && range.end ? Math.round((range.end.getTime() - range.start.getTime()) / 864e5) : 0;
  return (
    <div className={`forme-dates ${className}`} data-waiting={(!known && !today) || undefined}>
      <header>
        <button type="button" aria-label="Previous month" onClick={() => turn(-1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m14.5 6-6 6 6 6" />
          </svg>
        </button>
        <strong aria-live="polite">{new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(month)}</strong>
        <button type="button" aria-label="Next month" onClick={() => turn(1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m9.5 6 6 6-6 6" />
          </svg>
        </button>
      </header>
      <div className="forme-dates-week" aria-hidden="true">
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i}>{new Intl.DateTimeFormat(locale, { weekday: "short" }).format(day(2024, 0, 7 + weekStartsOn + i)).slice(0, 2)}</span>
        ))}
      </div>
      <div
        ref={grid}
        key={`${year}-${index}`}
        className="forme-dates-grid"
        role="group"
        aria-label="Days"
        onPointerLeave={() => setPreview(null)}
        onKeyDown={(e) => {
          const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, PageUp: 0, PageDown: 0 }[e.key];
          if (by === undefined) return;
          e.preventDefault();
          const turn = e.key === "PageDown" ? 1 : e.key === "PageUp" ? -1 : 0;
          // Clamp to the target month's last day, so 31 January turns to 28 February.
          const last = new Date(focusDay.getFullYear(), focusDay.getMonth() + turn + 1, 0).getDate();
          const next = turn
            ? day(focusDay.getFullYear(), focusDay.getMonth() + turn, Math.min(focusDay.getDate(), last))
            : day(focusDay.getFullYear(), focusDay.getMonth(), focusDay.getDate() + by);
          moved.current = true;
          setMonth(next);
          setCursor(next);
          setPreview(next);
        }}
      >
        {Array.from({ length: total }, (_, i) => {
          const date = day(year, index, i + 1);
          const inside = low && high && date >= day(low.getFullYear(), low.getMonth(), low.getDate()) && date <= high;
          return (
            <button
              key={i}
              type="button"
              style={i ? undefined : { gridColumnStart: lead + 1 }}
              tabIndex={same(date, focusDay) ? 0 : -1}
              aria-label={long.format(date)}
              aria-pressed={same(date, range.start) || same(date, range.end)}
              aria-current={same(date, today) ? "date" : undefined}
              data-inside={inside || undefined}
              data-edge={(lead + i) % 7 === 0 ? "left" : (lead + i) % 7 === 6 ? "right" : undefined}
              data-low={same(date, low) || undefined}
              data-high={same(date, high) || undefined}
              onPointerEnter={() => setPreview(date)}
              onClick={() => pick(date)}
            >
              <span>{i + 1}</span>
            </button>
          );
        })}
      </div>
      <p role="status">{nights ? `${nights} ${nights === 1 ? "night" : "nights"}` : range.start && !range.end ? "Now pick the last day" : "Pick the first day"}</p>
    </div>
  );
}
