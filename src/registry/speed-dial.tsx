"use client";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import "./speed-dial.css";

export interface SpeedDialAction {
  label: string;
  icon: ReactNode;
  onSelect?: () => void;
}
/** One round button that fans labelled actions along an arc. Tap it, or press, slide to an action and let go. */
export function SpeedDial({
  actions,
  label = "Create",
  radius = 104,
  className = "",
}: {
  actions: SpeedDialAction[];
  label?: string;
  /** The smallest radius of the arc. It grows if the actions need more room. */
  radius?: number;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [aim, setAim] = useState(-1);
  const [arc, setArc] = useState({ from: 170, to: 10, up: true });
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const press = useRef<{ x: number; y: number; wasOpen: boolean; moved: boolean } | null>(null);
  const last = actions.length - 1;
  const sweep = Math.abs(arc.from - arc.to);
  // A quarter circle runs diagonally, where square tiles need more room to clear each other.
  const reach = Math.max(radius, (last * (sweep > 90 ? 72 : 98)) / ((sweep * Math.PI) / 180));
  const spot = (i: number) => {
    const angle = ((last ? arc.from + ((arc.to - arc.from) / last) * i : (arc.from + arc.to) / 2) * Math.PI) / 180;
    return { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach * (arc.up ? -1 : 1) };
  };
  const unfold = () => {
    // Near an edge of the window it opens a quarter circle away from it.
    const r = root.current!.getBoundingClientRect();
    const x = r.left + r.width / 2,
      y = r.top + r.height / 2,
      room = radius + 36;
    const [from, to] = x < room ? [90, 0] : innerWidth - x < room ? [180, 90] : [170, 10];
    setArc({ from, to, up: y > room || y > innerHeight / 2 });
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    setAim(-1);
    trigger.current?.focus({ preventScroll: true });
  };
  const pick = (i: number) => {
    actions[i].onSelect?.();
    close();
  };
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  return (
    <div
      ref={root}
      className={`forme-dial ${className}`}
      data-open={open || undefined}
      onKeyDown={(e) => {
        if (!open) return;
        if (e.key === "Escape") {
          e.stopPropagation();
          return close();
        }
        const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
        if (!by) return;
        e.preventDefault();
        const items = [...root.current!.querySelectorAll<HTMLElement>("li button")];
        const at = items.indexOf(document.activeElement as HTMLElement);
        items[at < 0 ? (by > 0 ? 0 : last) : (at + by + items.length) % items.length].focus();
      }}
      onBlur={(e) => e.relatedTarget && !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      <button
        ref={trigger}
        type="button"
        className="forme-dial-trigger"
        aria-expanded={open}
        aria-label={label}
        onPointerDown={(e) => {
          if (e.button) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          press.current = { x: e.clientX, y: e.clientY, wasOpen: open, moved: false };
          if (!open) unfold();
        }}
        onPointerMove={(e) => {
          const held = press.current;
          if (!held) return;
          if (Math.hypot(e.clientX - held.x, e.clientY - held.y) > 14) held.moved = true;
          if (!held.moved) return;
          const r = root.current!.getBoundingClientRect();
          const zoom = r.width / root.current!.offsetWidth;
          const near = actions.map((_, i) => {
            const at = spot(i);
            return Math.hypot((e.clientX - r.left - r.width / 2) / zoom - at.x, (e.clientY - r.top - r.height / 2) / zoom - at.y);
          });
          const best = near.indexOf(Math.min(...near));
          setAim(near[best] < 54 ? best : -1);
        }}
        onPointerUp={() => {
          if (press.current?.moved) aim < 0 ? close() : pick(aim);
        }}
        onPointerCancel={() => {
          press.current = null;
          setAim(-1);
        }}
        onClick={() => {
          const held = press.current;
          press.current = null;
          if (held?.moved) return;
          // The press itself opened it, so only a second press closes.
          if (held ? held.wasOpen : open) close();
          else if (!held) unfold();
        }}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
      <ul inert={!open}>
        {actions.map((action, i) => (
          <li
            key={action.label}
            data-aim={aim === i || undefined}
            style={{ "--forme-dial-x": `${spot(i).x.toFixed(1)}px`, "--forme-dial-y": `${spot(i).y.toFixed(1)}px`, "--forme-dial-i": i, "--forme-dial-back": last - i } as CSSProperties}
          >
            <button type="button" onClick={() => pick(i)}>
              {action.icon}
              <span>{action.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
