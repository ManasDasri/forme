"use client";
import type { KeyboardEvent, MouseEvent, PointerEvent, ReactElement, ReactNode } from "react";
import { cloneElement, Fragment, useEffect, useId, useRef, useState } from "react";
import "./dropdown-menu.css";

export type MenuItem =
  | { kind?: "action"; label: string; icon?: ReactNode; shortcut?: string; disabled?: boolean; destructive?: boolean; onSelect?: () => void }
  /** On or off. The menu stays open, so several can be set in one visit. */
  | { kind: "check"; label: string; icon?: ReactNode; checked: boolean; onChange: (checked: boolean) => void }
  /** Pick one of a few. Put it in a submenu and the row that opens it shows the current pick. */
  | { kind: "choice"; label: string; value: string; options: { value: string; label: string; icon?: ReactNode }[]; onChange: (value: string) => void }
  | { kind: "menu"; label: string; icon?: ReactNode; items: MenuItem[] }
  | { kind: "line" };

const rows = '[role^="menuitem"]';
const buttonFor = (id: string) => document.querySelector<HTMLElement>(`[popovertarget="${id}"]`);

function List({ id, label, items, nested = false, enter }: { id: string; label: string; items: MenuItem[]; nested?: boolean; enter: { current: "first" | "last" | "" } }) {
  const base = useId();
  const list = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const waiting = useRef<Element | null>(null);
  const apex = useRef({ x: 0, y: 0 });
  const typed = useRef({ text: "", at: 0 });
  const [open, setOpen] = useState(false);
  const own = () => [...list.current!.querySelectorAll<HTMLElement>(rows)].filter((row) => row.closest("[role=menu]") === list.current);
  const mine = (e: { target: EventTarget }) => (e.target as Element).closest("[role=menu]") === list.current;

  useEffect(() => {
    const node = list.current!;
    const place = () => {
      const from = buttonFor(id);
      if (!from || !node.matches(":popover-open")) return;
      const b = from.getBoundingClientRect();
      const wide = document.documentElement.clientWidth;
      const w = node.offsetWidth;
      const h = node.scrollHeight;
      const fit = (x: number, size: number, room: number) => Math.max(8, Math.min(x, room - size - 8));
      let x = b.left;
      let y = b.bottom + 6;
      let room = innerHeight - 16;
      if (nested) {
        const m = node.parentElement!.closest("[role=menu]")!.getBoundingClientRect();
        const right = m.right + w - 4 < wide - 8;
        const beside = right || m.left - w + 4 > 8;
        x = right ? m.right - 4 : beside ? m.left - w + 4 : m.right - w + 6;
        y = fit(beside ? b.top - 6 : b.bottom, h, innerHeight);
        node.dataset.side = right ? "right" : beside ? "left" : "bottom";
      } else {
        const up = h > innerHeight - y - 8 && b.top > innerHeight - b.bottom;
        room = (up ? b.top : innerHeight - b.bottom) - 14;
        if (up) y = b.top - 6 - Math.min(h, room);
        if (x + w > wide - 8) x = b.right - w;
        node.dataset.side = up ? "top" : "bottom";
      }
      x = fit(x, w, wide);
      node.style.cssText = `left:${x}px;top:${y}px;max-height:${room}px;--forme-menu-from:${Math.max(16, Math.min(b.left + b.width / 2 - x, w - 16))}px`;
    };
    // Fires after layout and before paint, so the menu is never seen in the wrong place.
    const size = new ResizeObserver(place);
    size.observe(node);
    if (open) {
      place();
      const all = own();
      if (enter.current) (enter.current === "first" ? all[0] : all.at(-1))?.focus();
      else if (!nested) node.focus({ preventScroll: true });
      enter.current = "";
      addEventListener("scroll", place, { capture: true, passive: true });
      addEventListener("resize", place);
    }
    return () => {
      size.disconnect();
      removeEventListener("scroll", place, { capture: true });
      removeEventListener("resize", place);
    };
  }, [id, nested, open, enter]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const point = (row: HTMLElement | null) => {
    const node = mark.current!;
    if (!row) return void (node.style.opacity = "0");
    const fresh = node.style.opacity !== "1";
    if (fresh) node.style.transition = "none";
    node.style.opacity = "1";
    node.style.height = `${row.offsetHeight}px`;
    node.style.transform = `translateY(${row.offsetTop}px)`;
    node.toggleAttribute("data-destructive", row.hasAttribute("data-destructive"));
    if (fresh) {
      void node.offsetHeight;
      node.style.transition = "";
    }
  };
  const child = () => list.current!.querySelector<HTMLElement>("[role=menu]:popover-open");
  const visit = (row: HTMLElement) => {
    const sub = child();
    if (sub && sub.previousElementSibling !== row) sub.hidePopover();
    row.focus({ preventScroll: true });
    const next = row.nextElementSibling as HTMLElement | null;
    if (row.hasAttribute("aria-haspopup") && next && next !== sub) timer.current = setTimeout(() => next.showPopover(), 90);
  };
  const hover = (e: PointerEvent) => {
    const row = (e.target as Element).closest<HTMLElement>(rows);
    if (e.pointerType === "touch" || !row) return;
    if (!mine(e)) return clearTimeout(timer.current); // It reached the submenu.
    const sub = child();
    if (sub?.previousElementSibling === row) apex.current = { x: e.clientX, y: e.clientY };
    else if (sub) {
      // Cutting the corner towards an open submenu passes over other rows. Let it.
      const s = sub.getBoundingClientRect();
      const { x, y } = apex.current;
      const t = (e.clientX - x) / ((s.left > x ? s.left : s.right) - x);
      if (t > 0 && e.clientY > y + (s.top - y) * t - 8 && e.clientY < y + (s.bottom - y) * t + 8) {
        clearTimeout(timer.current);
        timer.current = setTimeout(() => visit(row), 260);
        waiting.current = null;
        return;
      }
    }
    if (waiting.current === row && document.activeElement === row) return;
    waiting.current = row;
    clearTimeout(timer.current);
    visit(row);
  };
  const keys = (e: KeyboardEvent) => {
    if (!mine(e)) return;
    const all = own();
    const at = all.indexOf(document.activeElement as HTMLElement);
    const go = (row?: HTMLElement) => row?.focus();
    const row = all[at];
    const typing = e.timeStamp - typed.current.at < 600 ? typed.current.text : "";
    if (e.key === "Tab") {
      buttonFor(id.split("/")[0])?.focus();
      list.current!.closest<HTMLElement>("[data-root]")!.hidePopover();
      return;
    }
    if (e.key === "ArrowDown") go(all[(at + 1) % all.length]);
    else if (e.key === "ArrowUp") go(all.at(at < 0 ? -1 : at - 1));
    else if (e.key === "Home") go(all[0]);
    else if (e.key === "End") go(all.at(-1));
    else if (e.key === "Escape" || (e.key === "ArrowLeft" && nested)) list.current!.hidePopover();
    else if (e.key === "ArrowRight" && row?.hasAttribute("aria-haspopup")) {
      enter.current = "first";
      const sub = row.nextElementSibling as HTMLElement;
      if (sub.matches(":popover-open")) sub.querySelector<HTMLElement>(rows)?.focus();
      else sub.showPopover();
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key !== " " || typing)) {
      const text = typing + e.key.toLowerCase();
      typed.current = { text, at: e.timeStamp };
      const same = [...text].every((c) => c === text[0]);
      const start = same ? at + 1 : Math.max(0, at);
      const order = [...all.slice(start), ...all.slice(0, start)];
      go(order.find((r) => r.dataset.label!.toLowerCase().startsWith(same ? text[0] : text)));
    } else return;
    e.preventDefault();
    e.stopPropagation();
  };
  const done = () => list.current!.closest<HTMLElement>("[data-root]")!.hidePopover();

  const icons = items.some((item) => ("icon" in item && item.icon) || (item.kind === "choice" && item.options.some((o) => o.icon)));
  const face = (text: string, icon: ReactNode, end?: ReactNode) => (
    <>
      {icons && (
        <span className="forme-menu-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="forme-menu-label">{text}</span>
      {end}
    </>
  );
  const row = { type: "button", tabIndex: -1 } as const;

  return (
    <div
      ref={list}
      id={id}
      popover="auto"
      role="menu"
      tabIndex={-1}
      aria-label={label}
      className="forme-menu"
      data-root={nested ? undefined : ""}
      onBeforeToggle={(e) => {
        if (e.target !== list.current || e.newState !== "closed") return;
        clearTimeout(timer.current);
        waiting.current = null;
        if (list.current!.contains(document.activeElement)) buttonFor(id)?.focus({ preventScroll: true });
      }}
      onToggle={(e) => {
        if (e.target !== list.current) return;
        const shown = e.newState === "open";
        setOpen(shown);
        if (!shown) point(null);
      }}
      onFocus={(e) => mine(e) && point(e.target === list.current ? null : (e.target as HTMLElement))}
      onPointerMove={hover}
      onPointerLeave={() => {
        clearTimeout(timer.current);
        waiting.current = null;
        if (!child() && list.current!.contains(document.activeElement)) list.current!.focus({ preventScroll: true });
      }}
      onKeyDown={keys}
    >
      <i ref={mark} className="forme-menu-mark" aria-hidden="true" />
      {items.map((item, i) => {
        if (item.kind === "line") return <hr key={i} />;
        if (item.kind === "check")
          return (
            <button {...row} key={i} role="menuitemcheckbox" aria-checked={item.checked} data-label={item.label} onClick={() => item.onChange(!item.checked)}>
              {face(
                item.label,
                item.icon,
                <svg className="forme-menu-box" viewBox="0 0 20 20" aria-hidden="true">
                  <rect x="1" y="1" width="18" height="18" rx="6" />
                  <path pathLength="1" d="m5.500 10.500 3 3 6-6.500" />
                </svg>,
              )}
            </button>
          );
        if (item.kind === "choice")
          return (
            <div key={i} role="group" aria-label={item.label}>
              {item.options.map((o) => (
                <button {...row} key={o.value} role="menuitemradio" aria-checked={o.value === item.value} data-label={o.label} onClick={() => item.onChange(o.value)}>
                  {face(
                    o.label,
                    o.icon,
                    <svg className="forme-menu-dot" viewBox="0 0 20 20" aria-hidden="true">
                      <circle cx="10" cy="10" r="9" />
                      <circle cx="10" cy="10" r="4" />
                    </svg>,
                  )}
                </button>
              ))}
            </div>
          );
        if (item.kind === "menu") {
          const sub = `${id}/${base}${i}`;
          const choice = item.items.find((c) => c.kind === "choice");
          return (
            <Fragment key={i}>
              <button
                {...row}
                role="menuitem"
                aria-haspopup="menu"
                popoverTarget={sub}
                popoverTargetAction="show"
                data-label={item.label}
                onClick={(e) => {
                  if (e.detail === 0) enter.current = "first";
                }}
              >
                {face(
                  item.label,
                  item.icon,
                  <span className="forme-menu-end">
                    {choice?.options.find((o) => o.value === choice.value)?.label}
                    <svg viewBox="0 0 20 20" aria-hidden="true">
                      <path d="m8 5 5 5-5 5" />
                    </svg>
                  </span>,
                )}
              </button>
              <List id={sub} label={item.label} items={item.items} nested enter={enter} />
            </Fragment>
          );
        }
        return (
          <button
            {...row}
            key={i}
            role="menuitem"
            aria-disabled={item.disabled}
            data-destructive={item.destructive ? "" : undefined}
            data-label={item.label}
            onClick={() => {
              if (item.disabled) return;
              done();
              item.onSelect?.();
            }}
          >
            {face(item.label, item.icon, item.shortcut && <kbd className="forme-menu-end">{item.shortcut}</kbd>)}
          </button>
        );
      })}
    </div>
  );
}

/** A menu of actions, switches and choices. Settings stay open while you change them; actions close it. */
export function DropdownMenu({
  trigger,
  label,
  items,
}: {
  /** Your own button. It must pass its props on to a real button. */
  trigger: ReactElement<Record<string, unknown>>;
  /** Names the menu for screen readers, such as "Playlist options". */
  label: string;
  items: MenuItem[];
}) {
  const id = useId();
  const enter = useRef<"first" | "last" | "">("");
  const { onClick, onKeyDown } = trigger.props as { onClick?: (e: MouseEvent) => void; onKeyDown?: (e: KeyboardEvent) => void };
  return (
    <>
      {cloneElement(trigger, {
        popoverTarget: id,
        "aria-haspopup": "menu",
        onClick: (e: MouseEvent) => {
          onClick?.(e);
          enter.current = e.detail === 0 ? "first" : "";
        },
        onKeyDown: (e: KeyboardEvent) => {
          onKeyDown?.(e);
          if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
          e.preventDefault();
          enter.current = e.key === "ArrowDown" ? "first" : "last";
          document.getElementById(id)!.showPopover();
        },
      })}
      <List id={id} label={label} items={items} enter={enter} />
    </>
  );
}
