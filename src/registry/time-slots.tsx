"use client";
import type { CSSProperties, KeyboardEvent, MouseEvent } from "react";
import { useEffect, useId, useRef, useState } from "react";
import "./time-slots.css";

export interface TimeSlotDay {
  /** Such as "2027-03-09". */
  date: string;
  /** Such as "09:30", in the timezone you name in zone. */
  slots: { time: string; taken?: boolean }[];
}
const utc = (date: string, time = "00:00") => new Date(`${date}T${time}:00Z`);

/** Pick a day, then a time. The time you press becomes the confirm button, right under your finger. */
export function TimeSlots({
  label,
  days,
  zone,
  value,
  defaultValue = "",
  onChange,
  onConfirm,
  confirmLabel = "Confirm",
  doneLabel = "Booked",
  parts = ["Morning", "Afternoon", "Evening"],
  locale = "en-GB",
  name,
  className = "",
}: {
  label: string;
  days: TimeSlotDay[];
  /** Says whose clock these times are on, such as "Lisbon time". */
  zone: string;
  /** The chosen slot as "2027-03-09T09:30", or an empty string. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Runs on the second press. Return a promise to wait for; throw an Error to show its message. Without it, the second press submits the form. */
  onConfirm?: (value: string) => void | Promise<void>;
  confirmLabel?: string;
  doneLabel?: string;
  /** Names for before noon, before five, and after. */
  parts?: [string, string, string];
  locale?: string;
  name?: string;
  className?: string;
}) {
  const id = useId();
  const strip = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(defaultValue);
  const [phase, setPhase] = useState<"idle" | "busy" | "done">("idle");
  const [problem, setProblem] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const current = value ?? own;
  const free = days.map((d) => d.slots.filter((s) => !s.taken).length);
  const wanted = days.findIndex((d) => d.date === (picked ?? current.split("T")[0]));
  const shown = Math.max(0, wanted < 0 ? free.findIndex(Boolean) : wanted);

  const write = (options: Intl.DateTimeFormatOptions) => {
    const format = new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" });
    return (date: string, time?: string) => format.format(utc(date, time));
  };
  const weekday = write({ weekday: "short" });
  const number = write({ day: "numeric" });
  const long = write({ weekday: "long", day: "numeric", month: "long" });
  const wide = write({ hour: "2-digit", minute: "2-digit" });
  // "9:00 AM" needs more room than "09:00".
  const roomy = wide("2027-01-01", "22:00").length > 5;
  const clock = roomy ? write({ hour: "numeric", minute: "2-digit" }) : wide;

  const choose = (next: string) => {
    setOwn(next);
    setPhase("idle");
    setProblem("");
    setPicked(days[shown]?.date ?? null);
    onChange?.(next);
  };
  const confirm = async () => {
    if (!onConfirm || phase !== "idle") return;
    setPhase("busy");
    try {
      await onConfirm(current);
      setPhase("done");
    } catch (error) {
      setPhase("idle");
      setProblem(error instanceof Error && error.message ? error.message : "That did not go through. Try again.");
    }
  };
  const press = (e: MouseEvent, at: string, taken?: boolean) => {
    if (taken || phase === "busy") return e.preventDefault();
    if (at !== current) {
      e.preventDefault();
      choose(at);
      // The second half of a double click is not a yes.
    } else if (e.detail > 1) e.preventDefault();
    else confirm();
  };
  const turn = (e: KeyboardEvent) => {
    const ends = { Home: 0, End: days.length - 1 }[e.key];
    const by = e.key === "ArrowRight" || e.key === "Home" ? 1 : e.key === "ArrowLeft" || e.key === "End" ? -1 : 0;
    if (!by) return;
    e.preventDefault();
    let to = ends ?? shown + by;
    while (days[to] && !free[to]) to += by;
    if (!days[to]) return;
    setPicked(days[to].date);
    (strip.current!.querySelectorAll('[role="tab"]')[to] as HTMLElement).focus({ preventScroll: true });
  };
  useEffect(() => {
    const form = strip.current?.closest("form");
    const reset = () => {
      setOwn(defaultValue);
      setPhase("idle");
    };
    form?.addEventListener("reset", reset);
    return () => form?.removeEventListener("reset", reset);
  }, [defaultValue]);

  const settled = useRef(false);
  useEffect(() => {
    const tab = strip.current!.querySelector<HTMLElement>('[aria-selected="true"]');
    const smooth = settled.current && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (tab) strip.current!.scrollTo({ left: tab.offsetLeft - (strip.current!.clientWidth - tab.offsetWidth) / 2, behavior: smooth ? "smooth" : "auto" });
    settled.current = true;
  }, [shown]);

  const [date, time] = current.split("T");
  const words = time ? `${long(date)} at ${clock(date, time)}` : "";
  const said = problem || (!time ? "" : phase === "done" ? `${doneLabel}, ${words}` : phase === "busy" ? "" : `${words} chosen. Press again to confirm.`);
  return (
    <div className={`forme-times ${className}`} role="group" aria-labelledby={`${id}-label`} data-roomy={roomy || undefined}>
      <div className="forme-times-card">
        <div className="forme-times-head">
          <span id={`${id}-label`}>{label}</span>
          <span data-problem={!!problem || undefined}>{problem || zone}</span>
        </div>
        <div ref={strip} className="forme-times-days" role="tablist" aria-label={`${label}, days`} onKeyDown={turn}>
          <div className="forme-times-mark" aria-hidden="true" style={{ "--forme-times-day": shown } as CSSProperties} />
          {days.map((d, i) => (
            <button
              key={d.date}
              type="button"
              role="tab"
              id={`${id}-day-${i}`}
              aria-controls={`${id}-times-${i}`}
              aria-selected={i === shown}
              aria-disabled={!free[i] || undefined}
              aria-label={`${long(d.date)}, ${free[i] ? `${free[i]} free` : "full"}`}
              tabIndex={i === shown ? 0 : -1}
              onClick={() => free[i] && setPicked(d.date)}
            >
              <span>{weekday(d.date)}</span>
              <strong>{number(d.date)}</strong>
              <small>{free[i] ? `${free[i]} free` : "Full"}</small>
            </button>
          ))}
        </div>
        <div className="forme-times-panels">
          {days.map((d, i) => (
            <div
              key={d.date}
              id={`${id}-times-${i}`}
              className="forme-times-panel"
              role="tabpanel"
              aria-labelledby={`${id}-day-${i}`}
              data-side={i < shown ? "before" : i > shown ? "after" : undefined}
            >
              {parts.map((part, p) => {
                const slots = d.slots.filter((s) => (s.time < "12" ? 0 : s.time < "17" ? 1 : 2) === p);
                return (
                  !!slots.length && (
                    <div key={part} className="forme-times-part" role="group" aria-labelledby={`${id}-${i}-${p}`}>
                      <span id={`${id}-${i}-${p}`}>{part}</span>
                      {slots.map((slot) => {
                        const at = `${d.date}T${slot.time}`;
                        const mine = at === current && (!slot.taken || phase === "done");
                        const text = clock(d.date, slot.time);
                        return (
                          <button
                            key={slot.time}
                            type={mine && !onConfirm ? "submit" : "button"}
                            className="forme-times-slot"
                            data-state={mine ? phase : undefined}
                            disabled={slot.taken && !mine}
                            aria-busy={(mine && phase === "busy") || undefined}
                            aria-label={mine ? `${phase === "done" ? doneLabel : confirmLabel}, ${words}` : slot.taken ? `${text}, taken` : text}
                            onClick={(e) => press(e, at, slot.taken)}
                            onKeyDown={(e) => {
                              if (e.repeat && e.key !== "Tab") e.preventDefault();
                              if (e.key !== "Escape" || !mine || phase !== "idle") return;
                              e.stopPropagation();
                              choose("");
                            }}
                          >
                            <span>{text}</span>
                            <span>{phase === "done" ? doneLabel : confirmLabel}</span>
                          </button>
                        );
                      })}
                    </div>
                  )
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <span className="forme-times-sr" role="status">
        {said}
      </span>
      {name && <input type="hidden" name={name} value={current} />}
    </div>
  );
}
