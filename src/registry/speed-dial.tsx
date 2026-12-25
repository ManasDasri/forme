"use client";
import type { CSSProperties, ReactNode } from "react";
import { useRef, useState } from "react";
import "./speed-dial.css";

export interface SpeedDialAction {
  label: string;
  icon: ReactNode;
  onSelect?: () => void;
}
/** One round button that fans its actions out along an arc. Escape or a second press folds it. */
export function SpeedDial({
  actions,
  label = "Create",
  radius = 104,
  className = "",
}: {
  actions: SpeedDialAction[];
  label?: string;
  radius?: number;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };
  return (
    <div
      className={`forme-dial ${className}`}
      data-open={open || undefined}
      onKeyDown={(e) => e.key === "Escape" && open && close()}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      <ul inert={!open}>
        {actions.map((action, i) => {
          const angle = actions.length === 1 ? 90 : 170 - (160 / (actions.length - 1)) * i;
          return (
            <li
              key={action.label}
              style={
                {
                  "--forme-dial-x": `${Math.cos((angle * Math.PI) / 180) * radius}px`,
                  "--forme-dial-y": `${-Math.sin((angle * Math.PI) / 180) * radius}px`,
                  "--forme-dial-i": i,
                } as CSSProperties
              }
            >
              <button
                type="button"
                aria-label={action.label}
                onClick={() => {
                  action.onSelect?.();
                  close();
                }}
              >
                {action.icon}
                <span aria-hidden="true">{action.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <button ref={trigger} type="button" className="forme-dial-trigger" aria-expanded={open} aria-label={label} onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
    </div>
  );
}
