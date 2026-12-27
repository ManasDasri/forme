"use client";
import type { CSSProperties, ReactNode } from "react";
import { useRef, useState } from "react";
import "./ticket.css";

/** An admission ticket with a perforated stub. Pull the stub, or press it, and it tears off. */
export function Ticket({
  title,
  detail,
  facts = [],
  stub = "Admit one",
  color = "#e9492b",
  ink = "#ffffff",
  torn: tornProp,
  onTear,
  className = "",
}: {
  title: ReactNode;
  detail?: ReactNode;
  facts?: { label: string; value: ReactNode }[];
  stub?: string;
  color?: string;
  ink?: string;
  /** Leave out and the ticket remembers for itself. */
  torn?: boolean;
  onTear?: () => void;
  className?: string;
}) {
  const [own, setTorn] = useState(false);
  const torn = tornProp ?? own;
  const [pull, setPull] = useState(0);
  const from = useRef<number | null>(null);
  const tear = () => {
    if (torn) return;
    setTorn(true);
    from.current = null;
    onTear?.();
  };
  return (
    <article
      className={`forme-ticket ${className}`}
      data-torn={torn || undefined}
      data-pulling={pull > 0 || undefined}
      style={{ "--forme-ticket": color, "--forme-ticket-ink": ink, "--forme-ticket-pull": pull } as CSSProperties}
    >
      <div className="forme-ticket-body">
        <h3>{title}</h3>
        {detail && <p>{detail}</p>}
        {facts.length > 0 && (
          <dl>
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      <button
        type="button"
        className="forme-ticket-stub"
        aria-label={torn ? `${stub}, torn` : `Tear off ${stub}`}
        disabled={torn}
        onClick={(e) => (e.detail === 0 || pull < 0.1) && tear()}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          from.current = e.clientX;
        }}
        onPointerMove={(e) => {
          if (from.current === null) return;
          const next = Math.max(0, Math.min(1, (e.clientX - from.current) / 70));
          setPull(next);
          if (next === 1) tear();
        }}
        onPointerUp={() => {
          from.current = null;
          // Let the click handler read the final pull before it springs back.
          setTimeout(() => setPull(0));
        }}
        onPointerCancel={() => {
          from.current = null;
          setPull(0);
        }}
      >
        <span>{stub}</span>
        <i aria-hidden="true" />
      </button>
    </article>
  );
}
