"use client";
import type { ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";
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
  // Where each row was on screen just before the order changed, so it can travel from there.
  const before = useRef<{ tops: Map<string, number>; id: string } | null>(null);
  const middle = (row: Element) => {
    const r = row.getBoundingClientRect();
    return r.top + r.height / 2;
  };
  const note = (id: string) => {
    before.current = { id, tops: new Map([...list.current!.children].map((row) => [(row as HTMLElement).dataset.id!, middle(row)])) };
  };
  useLayoutEffect(() => {
    const was = before.current;
    if (!was || held) return;
    before.current = null;
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    for (const row of list.current!.children) {
      const id = (row as HTMLElement).dataset.id!;
      row.getAnimations().forEach((a) => a instanceof CSSTransition && a.transitionProperty === "transform" && a.cancel());
      const gap = (was.tops.get(id) ?? middle(row)) - middle(row);
      const zoom = row.getBoundingClientRect().height / (row as HTMLElement).offsetHeight || 1;
      // The row that was moved stays on top until it has landed.
      const zIndex = id === was.id ? 2 : 1;
      if (Math.abs(gap) > 1) row.animate({ transform: [`translateY(${gap / zoom}px)`, "none"], zIndex: [zIndex, zIndex] }, { duration: 300, easing: "cubic-bezier(0.25, 1.15, 0.4, 1)" });
    }
  });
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
  const drop = (keep: boolean) => {
    if (!held) return;
    note(ids[held.from]);
    if (keep) place(held.from, held.to);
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
              data-id={id}
              data-held={mine || undefined}
              style={{ transform: mine ? `translateY(${held.dy}px)` : shift ? `translateY(${shift * grab.current.row}px)` : undefined }}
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
                onPointerUp={() => drop(true)}
                onPointerCancel={() => drop(false)}
                onKeyDown={(e) => {
                  if (e.key === "Escape" && held) return drop(false);
                  const by = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;
                  if (!by || held) return;
                  e.preventDefault();
                  const to = Math.max(0, Math.min(ids.length - 1, i + by));
                  const handle = e.currentTarget;
                  if (to === i) return;
                  note(id);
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
