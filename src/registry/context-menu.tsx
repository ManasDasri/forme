"use client";
import type { KeyboardEvent, PointerEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import "./context-menu.css";

export type ContextMenuItem =
  | { kind?: "action"; label: string; icon?: ReactNode; shortcut?: string; disabled?: boolean; destructive?: boolean; onSelect?: () => void }
  | { kind: "line" };
type Spot = { left: number; top: number; width: number; height: number; radius: string; x: number; y: number; from: "pointer" | "thing"; keyboard: boolean };

const leave = 170; // Matches the closing transition in the stylesheet.
const focusable = "button, a[href], input, select, textarea, [tabindex]";

/** Right-click, press and hold, or Shift+F10. The thing you pressed lifts and the rest of the page dims, so it is plain what the menu is about. */
export function ContextMenu({
  label,
  items,
  children,
  className = "",
}: {
  /** Names the menu for screen readers, such as "Photo options". */
  label: string;
  items: ContextMenuItem[];
  /** One thing, and make it a button or a link (or put one inside), so the keyboard can reach it too. */
  children: ReactNode;
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLElement>(null);
  const hold = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const start = useRef({ x: 0, y: 0 });
  const held = useRef(false);
  const typed = useRef({ text: "", at: 0 });
  const [spot, setSpot] = useState<Spot | null>(null);
  const [state, setState] = useState<"rest" | "holding" | "open">("rest");

  const show = (x: number, y: number, from: Spot["from"], keyboard = false) => {
    clearTimeout(hold.current);
    const thing = wrap.current!.firstElementChild ?? wrap.current!;
    const now = getComputedStyle(wrap.current!).scale;
    const r = thing.getBoundingClientRect();
    const s = parseFloat(now) || 1; // It may be mid-press, so undo that to get its true size.
    const width = r.width / s;
    const height = r.height / s;
    setSpot({ left: r.left - (width - r.width) / 2, top: r.top - (height - r.height) / 2, width, height, radius: getComputedStyle(thing).borderRadius, x, y, from, keyboard });
    setState("open");
  };
  const hide = () => layer.current?.matches(":popover-open") && layer.current.hidePopover();

  useEffect(() => {
    if (!spot) return;
    const node = menu.current!;
    layer.current!.showPopover();
    node.style.maxHeight = "";
    const w = node.offsetWidth;
    const h = Math.min(node.offsetHeight, innerHeight - 16);
    let { x, y } = spot;
    if (spot.from === "thing") {
      const below = spot.top + spot.height + 14;
      x = spot.left;
      y = below + h < innerHeight - 8 || spot.top < h + 22 ? below : spot.top - 14 - h;
    } else {
      if (x + w > innerWidth - 8) x -= w;
      if (y + h > innerHeight - 8) y -= h;
    }
    const left = Math.max(8, Math.min(x, innerWidth - w - 8));
    const top = Math.max(8, Math.min(y, innerHeight - h - 8));
    node.style.cssText = `left:${left}px;top:${top}px;max-height:${innerHeight - 16}px;transform-origin:${spot.x - left}px ${spot.y - top}px`;
    if (spot.keyboard) node.querySelector("button")?.focus();
    else node.focus();
    const scrolled = (e: Event) => !node.contains(e.target as Node) && hide();
    addEventListener("scroll", scrolled, { capture: true, passive: true });
    addEventListener("resize", hide);
    return () => {
      removeEventListener("scroll", scrolled, { capture: true });
      removeEventListener("resize", hide);
    };
  }, [spot]);
  useEffect(() => () => clearTimeout(hold.current), []);

  const drop = () => {
    clearTimeout(hold.current);
    setState((s) => (s === "holding" ? "rest" : s));
  };
  const press = (e: PointerEvent) => {
    held.current = false;
    if (e.pointerType === "mouse" || !e.isPrimary) return;
    start.current = { x: e.clientX, y: e.clientY };
    setState("holding");
    hold.current = setTimeout(() => {
      held.current = true;
      navigator.vibrate?.(8);
      show(start.current.x, start.current.y, "thing");
    }, 420);
  };
  const point = (row: HTMLElement | null) => {
    const node = mark.current!;
    if (!row) return void (node.style.opacity = "0");
    const fresh = node.style.opacity !== "1";
    node.style.cssText = `opacity:1;height:${row.offsetHeight}px;transform:translateY(${row.offsetTop}px);${fresh ? "transition:none" : ""}`;
    node.toggleAttribute("data-destructive", row.hasAttribute("data-destructive"));
    void node.offsetHeight;
    node.style.transition = "";
  };
  const keys = (e: KeyboardEvent) => {
    const all = [...menu.current!.querySelectorAll("button")];
    const at = all.indexOf(document.activeElement as HTMLButtonElement);
    const typing = e.timeStamp - typed.current.at < 600 ? typed.current.text : "";
    e.stopPropagation();
    if (e.key === "ArrowDown") all[(at + 1) % all.length]?.focus();
    else if (e.key === "ArrowUp") all.at(at < 0 ? -1 : at - 1)?.focus();
    else if (e.key === "Home") all[0]?.focus();
    else if (e.key === "End") all.at(-1)?.focus();
    else if (e.key === "Escape" || e.key === "Tab") hide();
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key !== " " || typing)) {
      const text = typing + e.key.toLowerCase();
      typed.current = { text, at: e.timeStamp };
      const same = [...text].every((c) => c === text[0]);
      const from = same ? at + 1 : Math.max(0, at);
      [...all.slice(from), ...all.slice(0, from)].find((row) => row.dataset.label!.toLowerCase().startsWith(same ? text[0] : text))?.focus();
    } else return;
    e.preventDefault();
  };
  const icons = items.some((item) => item.kind !== "line" && item.icon);

  return (
    <>
      <div
        ref={wrap}
        className={`forme-context ${className}`}
        data-state={state}
        onContextMenu={(e) => {
          e.preventDefault();
          if (held.current) return;
          const pointer = (e.nativeEvent as unknown as globalThis.PointerEvent).pointerType;
          show(e.clientX, e.clientY, pointer === "touch" || pointer === "pen" ? "thing" : "pointer");
        }}
        onKeyDown={(e) => {
          if (e.key !== "ContextMenu" && !(e.shiftKey && e.key === "F10")) return;
          e.preventDefault();
          const r = wrap.current!.getBoundingClientRect();
          show(r.left + 24, r.bottom, "thing", true);
        }}
        onPointerDown={press}
        onPointerMove={(e) => Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > 8 && drop()}
        onPointerUp={drop}
        onPointerCancel={drop}
        onClickCapture={(e) => {
          if (!held.current) return;
          held.current = false;
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        {children}
      </div>
      {spot && (
        <div
          ref={layer}
          popover="manual"
          className="forme-context-layer"
          onBeforeToggle={(e) => {
            if (e.newState === "open") return;
            setState("rest");
            point(null);
            if (layer.current!.contains(document.activeElement)) wrap.current!.querySelector<HTMLElement>(focusable)?.focus({ preventScroll: true });
          }}
          onPointerDown={(e) => e.target === e.currentTarget && e.button === 0 && hide()}
          onClick={(e) => e.stopPropagation()}
          onContextMenu={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (e.target !== e.currentTarget) return;
            // A second right-click means "no, that one", so pass it to whatever is underneath.
            hide();
            layer.current!.style.visibility = "hidden";
            const under = document.elementFromPoint(e.clientX, e.clientY);
            layer.current!.style.visibility = "";
            under?.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY }));
          }}
        >
          <i className="forme-context-hole" aria-hidden="true" style={{ left: spot.left, top: spot.top, width: spot.width, height: spot.height, borderRadius: spot.radius }} />
          <div
            ref={menu}
            role="menu"
            tabIndex={-1}
            aria-label={label}
            className="forme-context-menu"
            onKeyDown={keys}
            onFocus={(e) => point(e.target === menu.current ? null : e.target)}
            onPointerMove={(e) => e.pointerType !== "touch" && (e.target as Element).closest("button")?.focus({ preventScroll: true })}
            onPointerLeave={() => menu.current!.contains(document.activeElement) && menu.current!.focus()}
          >
            <i ref={mark} aria-hidden="true" />
            {items.map((item, i) =>
              item.kind === "line" ? (
                <hr key={i} />
              ) : (
                <button
                  key={i}
                  type="button"
                  role="menuitem"
                  tabIndex={-1}
                  aria-disabled={item.disabled}
                  data-label={item.label}
                  data-destructive={item.destructive ? "" : undefined}
                  onClick={() => {
                    if (item.disabled) return;
                    hide();
                    // Let it settle back first, so you see where the change happens.
                    if (item.onSelect) setTimeout(item.onSelect, leave);
                  }}
                >
                  {icons && <span aria-hidden="true">{item.icon}</span>}
                  <b>{item.label}</b>
                  {item.shortcut && <kbd>{item.shortcut}</kbd>}
                </button>
              ),
            )}
          </div>
        </div>
      )}
    </>
  );
}
