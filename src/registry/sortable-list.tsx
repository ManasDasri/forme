"use client";
import type { ReactNode } from "react";
import { useRef, useState } from "react";
import "./sortable-list.css";

export interface SortableItem {
  id: string;
  label: string;
  content?: ReactNode;
}
/** Rows you can pick up and drop in a new place. With a keyboard: focus a handle, use the arrow keys. */
export function SortableList({
  label,
  items,
  onChange,
  className = "",
}: {
  label: string;
  items: SortableItem[];
  onChange?: (ids: string[]) => void;
  className?: string;
}) {
  const [order, setOrder] = useState(() => items.map((i) => i.id));
  const [held, setHeld] = useState<{ from: number; to: number; dy: number } | null>(null);
  const [said, setSaid] = useState("");
  const list = useRef<HTMLUListElement>(null);
  const grab = useRef({ y: 0, row: 0 });
  // Items added or removed by the parent join or leave without losing the user's order.
  const ids = [...order.filter((id) => items.some((i) => i.id === id)), ...items.map((i) => i.id).filter((id) => !order.includes(id))];
  const place = (from: number, to: number) => {
    const next = [...ids];
    next.splice(to, 0, ...next.splice(from, 1));
    setOrder(next);
    if (from === to) return;
    onChange?.(next);
    setSaid(`${items.find((i) => i.id === ids[from])!.label} moved to ${to + 1} of ${next.length}`);
  };
  const drop = () => {
    if (held) place(held.from, held.to);
    setHeld(null);
  };
  return (
    <div className={`forme-sort ${className}`}>
      <ul ref={list} aria-label={label} data-dragging={held ? "" : undefined}>
        {ids.map((id, i) => {
          const item = items.find((x) => x.id === id)!;
          const mine = held?.from === i;
          // Rows between the start and the target step aside by one row.
          const shift = !held || mine ? 0 : held.from < i && i <= held.to ? -1 : held.to <= i && i < held.from ? 1 : 0;
          return (
            <li
              key={id}
              data-held={mine || undefined}
              style={{ transform: mine ? `translateY(${held.dy}px) rotate(-1.2deg) scale(1.03)` : shift ? `translateY(${shift * grab.current.row}px)` : undefined }}
            >
              <button
                type="button"
                aria-label={`Move ${item.label}, ${i + 1} of ${ids.length}`}
                onPointerDown={(e) => {
                  if (e.button) return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  const rows = list.current!.children;
                  grab.current = {
                    y: e.clientY,
                    row: rows.length > 1 ? rows[1].getBoundingClientRect().top - rows[0].getBoundingClientRect().top : 0,
                  };
                  setHeld({ from: i, to: i, dy: 0 });
                }}
                onPointerMove={(e) => {
                  if (!held || !mine) return;
                  const { y, row } = grab.current;
                  const dy = Math.max(-i * row - 8, Math.min((ids.length - 1 - i) * row + 8, e.clientY - y));
                  setHeld({ from: i, dy, to: Math.max(0, Math.min(ids.length - 1, i + Math.round(dy / (row || 1)))) });
                }}
                onPointerUp={drop}
                onPointerCancel={() => setHeld(null)}
                onKeyDown={(e) => {
                  const by = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;
                  if (!by) return;
                  e.preventDefault();
                  const to = Math.max(0, Math.min(ids.length - 1, i + by));
                  const handle = e.currentTarget;
                  place(i, to);
                  // Moving a row in the DOM can drop focus, so hand it back.
                  setTimeout(() => handle.focus());
                }}
              >
                <svg viewBox="0 0 12 20" aria-hidden="true">
                  <path d="M3 4h.01M9 4h.01M3 10h.01M9 10h.01M3 16h.01M9 16h.01" />
                </svg>
              </button>
              <div>{item.content ?? item.label}</div>
            </li>
          );
        })}
      </ul>
      <span className="forme-sort-sr" role="status">
        {said}
      </span>
    </div>
  );
}
