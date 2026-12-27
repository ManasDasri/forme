"use client";
import type { KeyboardEvent, PointerEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import "./inbox-list.css";

export interface InboxItem {
  id: string;
  who: string;
  what: string;
  /** Ready to show: "9:12", "Monday". */
  when: string;
  /** The heading it sits under, such as "Today". Items with the same one should be next to each other. */
  group?: string;
  unread?: boolean;
  /** A photo or icon. Without one, the first letter of the name. */
  avatar?: ReactNode;
}
type Place = "cleared" | "gone";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);
/** How far across a row has to go before letting go clears it. */
const FAR = 0.3;
const nobody = (
  <svg className="forme-inbox-art" viewBox="0 0 160 116" aria-hidden="true">
    <path fill="#d9dcdf" d="M22 110a58 5 0 1 0 116 0 58 5 0 1 0-116 0Z" />
    <path fill="#8a5a3b" d="M73 74h14v36H73Z" />
    <path fill="#c23a20" d="M42 52c0-13 9-22 21-22h41c12 0 20 9 20 22v28H42Z" />
    <path fill="#e9492b" d="M63 30h41c12 0 20 9 20 22v28H84V52c0-13-9-22-21-22Z" />
    <path fill="#17181b" d="M47 54c0-11 7-18 16-18s16 7 16 18v21H47Z" />
    <path fill="#f7a48f" d="M38 78h46v7a3 3 0 0 1-3 3H41a3 3 0 0 1-3-3Z" />
    <path fill="#17181b" d="M104 60h4v18h-4ZM104 74h16v6h-16Z" />
    <g className="forme-inbox-bird">
      <path fill="#d99a1c" d="m109 20 15-7-5 13Z" />
      <path fill="#f2be3e" d="M85 21c0-8 6-13 13-13 9 0 15 7 15 14 0 6-5 9-14 9S85 28 85 21Z" />
      <path fill="#d99a1c" d="M97 20c5-2 11-1 13 2-2 5-9 6-13-2Z" />
      <path fill="#e9492b" d="m86 17-7 3 7 3Z" />
      <path fill="none" stroke="#17181b" strokeWidth="1.800" strokeLinecap="round" d="M89.500 17q2 1.800 4 0" />
    </g>
  </svg>
);

/** Notifications you can read, clear and bring back. The undo waits exactly where the row was. */
export function InboxList({
  label = "Inbox",
  items,
  onOpen,
  onRead,
  onClear,
  empty = "All clear",
  className = "",
}: {
  label?: string;
  items: InboxItem[];
  onOpen?: (id: string) => void;
  /** Which ones changed, and whether they are now read. */
  onRead?: (ids: string[], read: boolean) => void;
  /** Fires once the chance to undo has passed, so there is nothing to restore. */
  onClear?: (id: string) => void;
  /** Goes under the drawing when nothing is left. */
  empty?: ReactNode;
  className?: string;
}) {
  const root = useRef<HTMLElement>(null);
  const drag = useRef<{ id: string; x: number; y: number; at: number; last: number; speed: number; moving: boolean } | null>(null);
  const dragged = useRef(false);
  const [marks, setMarks] = useState<Record<string, boolean>>({});
  const [places, setPlaces] = useState<Record<string, Place | undefined>>({});
  const [sides, setSides] = useState<Record<string, number>>({});
  const [pull, setPull] = useState<{ id: string; x: number; armed: boolean } | null>(null);
  const [only, setOnly] = useState(false);
  const [said, setSaid] = useState("");
  const goal = useRef("");

  const isUnread = (i: InboxItem) => marks[i.id] ?? !!i.unread;
  const waiting = items.filter((i) => isUnread(i) && !places[i.id]);
  // A cleared row still counts while its undo is showing.
  const isHere = (i: InboxItem) => places[i.id] !== "gone" && (places[i.id] === "cleared" || !only || isUnread(i));
  const here = items.filter(isHere);
  const groups: { name?: string; items: InboxItem[] }[] = [];
  for (const i of items) {
    if (groups.at(-1)?.name !== i.group || !groups.length) groups.push({ name: i.group, items: [] });
    groups.at(-1)!.items.push(i);
  }

  useEffect(() => {
    if (!goal.current) return;
    root.current!.querySelector<HTMLElement>(goal.current)?.focus({ preventScroll: true });
    goal.current = "";
  });
  const last = useRef({ places, onClear });
  useEffect(() => {
    last.current = { places, onClear };
  });
  // Leaving the page counts as not undoing.
  useEffect(() => () => Object.entries(last.current.places).forEach(([id, place]) => place === "cleared" && last.current.onClear?.(id)), []);
  const inRow = (id: string, part: string) => `[data-id="${CSS.escape(id)}"] ${part}`;
  const read = (list: InboxItem[], now: boolean) => {
    if (!list.length) return;
    setMarks({ ...marks, ...Object.fromEntries(list.map((i) => [i.id, !now])) });
    onRead?.(list.map((i) => i.id), now);
  };
  const clear = (i: InboxItem, side = 1) => {
    setSides({ ...sides, [i.id]: side });
    setPlaces({ ...places, [i.id]: "cleared" });
    setSaid(`Cleared, ${i.who}: ${i.what}`);
    goal.current = inRow(i.id, ".forme-inbox-undo button");
  };
  const undo = (i: InboxItem) => {
    setPlaces({ ...places, [i.id]: undefined });
    setSaid("Put back");
    goal.current = inRow(i.id, ".forme-inbox-open");
  };
  const close = (i: InboxItem, li: HTMLElement) => {
    if (places[i.id] !== "cleared") return;
    if (li.contains(document.activeElement)) goal.current = ".forme-inbox-view";
    setPlaces((p) => ({ ...p, [i.id]: "gone" }));
    onClear?.(i.id);
  };

  const onMove = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    const x = e.clientX - d.x;
    if (!d.moving) {
      if (Math.abs(x) < 8 || Math.abs(x) < Math.abs(e.clientY - d.y)) return;
      d.moving = dragged.current = true;
      d.x = e.clientX;
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }
    if (e.timeStamp > d.at) d.speed = d.speed * 0.4 + ((e.clientX - d.last) / (e.timeStamp - d.at)) * 0.6;
    d.last = e.clientX;
    d.at = e.timeStamp;
    setPull({ id: d.id, x, armed: Math.abs(x) > e.currentTarget.offsetWidth * FAR });
  };
  const onLift = (i: InboxItem, e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    drag.current = null;
    setPull(null);
    if (!d?.moving) return;
    const x = e.clientX - d.x;
    const flick = Math.abs(d.speed) > 0.5 && Math.sign(d.speed) === Math.sign(x);
    if (e.type === "pointerup" && (flick || Math.abs(x) > e.currentTarget.offsetWidth * FAR)) clear(i, Math.sign(x));
  };

  return (
    <section ref={root} aria-label={label} className={`forme-inbox ${className}`}>
      <header>
        <h2>{label}</h2>
        <button type="button" className="forme-inbox-only" aria-pressed={only} onClick={() => setOnly(!only)}>
          Unread <b key={waiting.length}>{waiting.length}</b>
        </button>
        <button type="button" className="forme-inbox-all" aria-label="Mark all as read" title="Mark all as read" aria-disabled={!waiting.length} onClick={() => read(waiting, true)}>
          {icon("M2.500 12.500l4.500 4.500L16 7.500M11 15.500l1.500 1.500L21.500 7.500")}
        </button>
      </header>
      <div className="forme-inbox-view" tabIndex={-1}>
        {groups.map((g, n) => (
          <div key={g.name ?? n} role="group" aria-label={g.name}>
            {g.name && (
              <div className="forme-inbox-fold" data-shut={!g.items.some(isHere) || undefined}>
                <div>
                  <h3>{g.name}</h3>
                </div>
              </div>
            )}
            <ul>
              {g.items.map((i) => {
                const cleared = places[i.id] === "cleared";
                const shown = isHere(i) && !places[i.id];
                const x = pull?.id === i.id ? pull.x : 0;
                return (
                  <li key={i.id} data-id={i.id} data-unread={isUnread(i) || undefined}>
                    <div className="forme-inbox-fold" data-shut={!shown || undefined} data-cleared={!!places[i.id] || undefined} inert={!shown}>
                      <div>
                        <span className="forme-inbox-under" data-side={x < 0 ? "right" : "left"} data-armed={(x && pull?.armed) || undefined} aria-hidden="true" style={{ opacity: Math.min(1, Math.abs(x) / 40) }}>
                          Clear
                        </span>
                        <div
                          className="forme-inbox-row"
                          data-held={x ? "" : undefined}
                          style={{ transform: x ? `translateX(${x}px)` : places[i.id] ? `translateX(${sides[i.id] * 105}%)` : undefined }}
                          onPointerDown={(e) => {
                            dragged.current = false;
                            if (!e.button) drag.current = { id: i.id, x: e.clientX, y: e.clientY, at: e.timeStamp, last: e.clientX, speed: 0, moving: false };
                          }}
                          onPointerMove={onMove}
                          onPointerUp={(e) => onLift(i, e)}
                          onPointerCancel={(e) => onLift(i, e)}
                          onClickCapture={(e) => {
                            if (!dragged.current || !e.detail) return;
                            e.preventDefault();
                            e.stopPropagation();
                          }}
                        >
                          <button type="button" className="forme-inbox-dot" aria-label={`Mark as ${isUnread(i) ? "read" : "unread"}: ${i.who}`} onClick={() => read([i], isUnread(i))}>
                            <i />
                          </button>
                          <button
                            type="button"
                            className="forme-inbox-open"
                            onClick={() => {
                              if (isUnread(i)) read([i], true);
                              onOpen?.(i.id);
                            }}
                            onKeyDown={(e: KeyboardEvent) => (e.key === "Delete" || e.key === "Backspace") && clear(i)}
                          >
                            <span className="forme-inbox-face" aria-hidden="true">
                              {i.avatar ?? i.who.trim()[0]}
                            </span>
                            <span className="forme-inbox-text">
                              <strong>
                                {isUnread(i) && <span className="forme-inbox-sr">Unread, </span>}
                                {i.who}
                              </strong>
                              <time>{i.when}</time>
                              <span>{i.what}</span>
                            </span>
                          </button>
                          <button type="button" className="forme-inbox-clear" aria-label={`Clear ${i.who}: ${i.what}`} onClick={() => clear(i)}>
                            {icon("M7 7l10 10M17 7 7 17")}
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="forme-inbox-fold" data-shut={!cleared || undefined} inert={!cleared}>
                      <div>
                        <div className="forme-inbox-undo" onAnimationEnd={(e) => e.animationName === "forme-inbox-wait" && close(i, e.currentTarget)}>
                          <span>{i.who}, cleared</span>
                          <button type="button" onClick={() => undo(i)}>
                            Undo
                          </button>
                          {cleared && <i />}
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        <div className="forme-inbox-fold" data-shut={here.length > 0 || undefined} inert={here.length > 0}>
          <div>
            <div className="forme-inbox-empty">
              {nobody}
              {items.some((i) => !places[i.id]) ? "Nothing unread" : empty}
            </div>
          </div>
        </div>
      </div>
      <span className="forme-inbox-sr" role="status">
        {said}
      </span>
    </section>
  );
}
