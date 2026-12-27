"use client";
import type { CSSProperties } from "react";
import { useId, useState } from "react";
import "./order-tracker.css";

export interface OrderStep {
  label: string;
  /** When it happened, or when it should: "Tue 14:10", "Thu". */
  at?: string;
}
export interface OrderEvent {
  at: string;
  text: string;
}
/** Where the parcel is, when it arrives, and what to do if it does not. */
export function OrderTracker({
  title,
  expected,
  steps,
  current,
  along = 0.5,
  status = "moving",
  note,
  action,
  history,
  className = "",
}: {
  title: string;
  /** The window, in words: "Thursday, 2 to 4 pm". */
  expected: string;
  steps: OrderStep[];
  /** Index of the last step that has happened. The last one means delivered. */
  current: number;
  /** How far the van is towards the next step, from 0 to 1. */
  along?: number;
  status?: "moving" | "delayed" | "failed";
  /** What happens next, or what went wrong and what to do. */
  note?: string;
  action?: { label: string; onClick: () => void };
  /** Newest first. */
  history?: OrderEvent[];
  className?: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const last = steps.length - 1;
  const here = Math.max(0, Math.min(last, current));
  const done = here === last;
  const position = done ? last : here + Math.max(0, Math.min(1, along));
  const state = done ? "delivered" : status;
  return (
    <div
      className={`forme-order ${className}`}
      data-state={state}
      style={{ "--forme-order-count": steps.length, "--forme-order-at": position, "--forme-order-part": last ? position / last : 0 } as CSSProperties}
    >
      <div className="forme-order-card">
        <div className="forme-order-head">
          <span>{title}</span>
          {!!history?.length && (
            <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
              History
            </button>
          )}
          <strong>{expected}</strong>
          <p role="status">
            {state === "delayed" && <b>Running late. </b>}
            {state === "failed" && <b>Not delivered. </b>}
            {note}
          </p>
        </div>
        <div className="forme-order-body" data-open={open || undefined}>
          <div className="forme-order-route" inert={open}>
            <div className="forme-order-road" aria-hidden="true">
              <i />
              <span>
                <Van />
                <VanFromAbove />
              </span>
              <Door parcel={done} slip={state === "failed"} />
            </div>
            <ol>
              {steps.map((step, i) => (
                <li key={step.label} data-done={i <= here || undefined} aria-current={i === here ? "step" : undefined}>
                  <span>{step.label}</span>
                  {step.at && <span>{step.at}</span>}
                </li>
              ))}
            </ol>
          </div>
          {!!history?.length && (
            <div id={id} className="forme-order-history" role="region" aria-label={`History of ${title}`} tabIndex={open ? 0 : -1} inert={!open}>
              <ol>
                {history.map((event, i) => (
                  <li key={i}>
                    <span>{event.at}</span>
                    <span>{event.text}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
        {action && (
          <button type="button" className="forme-order-action" onClick={action.onClick}>
            {action.label}
          </button>
        )}
      </div>
    </div>
  );
}
const Van = () => (
  <svg className="is-side" viewBox="0 0 66 40">
    <g className="is-body">
      <path fill="var(--forme-order-color)" d="M6 3h37c2.5 0 4.6 1.1 6 3.2l5.8 8.9 4.9 1.5c2 .6 3.3 2.4 3.3 4.5V29a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V7a4 4 0 0 1 4-4Z" />
      <path fill="#fff" opacity=".22" d="M6 3h37c1.2 0 2.3.2 3.2.7L2 7.5V7a4 4 0 0 1 4-4Z" />
      <path fill="#000" opacity=".16" d="M2 25h61v4a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3Z" />
      <path fill="#d9ebf7" d="M41 8h2.6c.9 0 1.7.5 2.2 1.2l4 6.3H41Z" />
      <path stroke="#000" strokeOpacity=".28" strokeWidth="1.2" d="M37.5 6v23" />
      <rect x="10" y="10" width="13" height="11" rx="1.5" fill="#f2be3e" />
      <path stroke="#8a6410" strokeWidth="1.6" d="M16.5 10v11" />
      <rect x="60" y="20" width="3.5" height="4.5" rx="1.2" fill="#ffe9ad" />
      <rect className="is-hazard" x="1" y="18" width="3" height="5" rx="1" fill="#ffb21c" />
      <rect className="is-hazard" x="57.5" y="25.5" width="4" height="3" rx="1" fill="#ffb21c" />
    </g>
    {[15, 49].map((x) => (
      <g key={x} transform={`translate(${x} 32)`}>
        <g className="is-wheel">
          <circle r="6.2" fill="#17181b" />
          <circle r="2.8" fill="#c6cacd" />
          <path stroke="#17181b" strokeWidth="1.3" d="M0-2.8v5.6" />
        </g>
      </g>
    ))}
  </svg>
);
const VanFromAbove = () => (
  <svg className="is-above" viewBox="0 0 24 42">
    <path fill="#17181b" d="M1 8h3v7H1zM20 8h3v7h-3zM1 29h3v7H1zM20 29h3v7h-3z" />
    <path fill="var(--forme-order-color)" d="M6 1h12a4 4 0 0 1 4 4v29c0 4.5-3 7-10 7S2 38.5 2 34V5a4 4 0 0 1 4-4Z" />
    <path fill="#d9ebf7" d="M4.5 29.5c4.8-1.5 10.2-1.5 15 0L18 35c-3.8.9-8.2.9-12 0Z" />
    <rect x="7" y="8" width="10" height="13" rx="1.5" fill="#f2be3e" />
    <path stroke="#8a6410" strokeWidth="1.5" d="M12 8v13" />
    <path className="is-hazard" fill="#ffb21c" d="M3 2h4v3H3zM17 2h4v3h-4zM3.5 37h3.5v3H3.5zM17 37h3.5v3H17z" />
  </svg>
);
const Door = ({ parcel, slip }: { parcel: boolean; slip: boolean }) => (
  <svg className="is-door" viewBox="0 0 40 46" data-parcel={parcel || undefined} data-slip={slip || undefined}>
    <path fill="#c6cacd" d="M11 46V12a12 12 0 0 1 24 0v34Z" />
    <path fill="#17493b" d="M14 43V12.5a9 9 0 0 1 18 0V43Z" />
    <path fill="#f6dc93" d="M17 16v-3.5a6 6 0 0 1 12 0V16Z" />
    <circle cx="28.5" cy="28" r="1.4" fill="#f2be3e" />
    <path fill="#8b9096" d="M9 43h28v3H9z" />
    <rect className="is-slip" x="18" y="20" width="8" height="10" rx="1" fill="#fff" />
    <g className="is-parcel">
      <rect y="31" width="16" height="13" rx="1.5" fill="#d9a04a" />
      <path fill="#a8742a" d="M6.5 31h3v13h-3z" />
    </g>
  </svg>
);
