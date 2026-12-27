"use client";
import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode } from "react";
import { useEffect, useId, useRef, useState } from "react";
import "./side-panel.css";

/** Details from the side. Drag its edge to resize it, or keep dragging and it slides away. */
export function SidePanel({
  open,
  onClose,
  title,
  children,
  side = "right",
  modal = true,
  contained = false,
  defaultWidth = 400,
  minWidth = 280,
  maxWidth = 720,
  onPrevious,
  onNext,
  className = "",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  side?: "left" | "right";
  /** Turn off to keep the page usable. The panel then publishes its width as --forme-panel-room, so your layout can make space. */
  modal?: boolean;
  /** Stay inside the nearest positioned parent instead of the window. Never modal. */
  contained?: boolean;
  defaultWidth?: number;
  minWidth?: number;
  maxWidth?: number;
  /** Pass either one to get both arrows. Leave one out at the ends of the list and its arrow is disabled. */
  onPrevious?: () => void;
  onNext?: () => void;
  className?: string;
}) {
  const id = useId();
  const panel = useRef<HTMLDialogElement>(null);
  const back = useRef<HTMLElement | null>(null);
  const mounted = useRef(false);
  const kept = useRef(defaultWidth);
  const from = useRef<{ x: number; width: number; resize: boolean; last: number; at: number; speed: number } | null>(null);
  const [width, setWidth] = useState(defaultWidth);
  const [drag, setDrag] = useState(0);
  const [held, setHeld] = useState(false);
  const [full, setFull] = useState(false);
  const [way, setWay] = useState("");
  const blocks = modal && !contained;
  const nav = !!(onPrevious || onNext);
  const host = () => (contained ? panel.current!.parentElement! : document.documentElement);
  const widest = () => Math.max(minWidth, Math.min(maxWidth, host().clientWidth - 48));

  useEffect(() => {
    const box = contained ? panel.current!.parentElement! : document.documentElement;
    const measure = () => {
      setFull(box.clientWidth < minWidth + 200);
      setWidth((w) => Math.max(minWidth, Math.min(w, box.clientWidth - 48)));
    };
    measure();
    const size = new ResizeObserver(measure);
    size.observe(box);
    return () => size.disconnect();
  }, [contained, minWidth]);

  useEffect(() => {
    const node = panel.current!;
    const page = document.documentElement;
    if (open && !node.open) {
      back.current = document.activeElement as HTMLElement | null;
      setWay("");
      setDrag(0);
      setWidth(Math.min(kept.current, widest()));
      if (blocks) {
        if (innerWidth > page.clientWidth) page.style.scrollbarGutter = "stable"; // Keeps the page still when its scrollbar goes.
        node.showModal();
      } else node.open = true; // Not show(), which grabs focus and can scroll the page.
      // Already open on load is part of the page, not an interruption.
      if (blocks || mounted.current) node.focus({ preventScroll: true });
    } else if (!open && node.open) {
      const inside = node.contains(document.activeElement);
      node.close();
      page.style.removeProperty("scrollbar-gutter");
      if (inside) back.current?.focus({ preventScroll: true });
    }
    mounted.current = true;
  });
  useEffect(() => () => void document.documentElement.style.removeProperty("scrollbar-gutter"), []);

  useEffect(() => {
    if (blocks) return;
    const box = host();
    box.style.setProperty("--forme-panel-room", open && !full ? `${width}px` : "0px");
    return () => void box.style.removeProperty("--forme-panel-room");
  });
  useEffect(() => {
    if (!open || blocks) return;
    const box = contained ? panel.current!.parentElement! : document;
    const escape = (e: Event) => (e as globalThis.KeyboardEvent).key === "Escape" && !e.defaultPrevented && onClose();
    box.addEventListener("keydown", escape);
    return () => box.removeEventListener("keydown", escape);
  }, [open, blocks, contained, onClose]);

  const grab = (resize: boolean) => ({
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.button || (e.target as Element).closest("button") || (!resize && e.pointerType === "mouse")) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      from.current = { x: e.clientX, width, resize: resize && !full, last: e.clientX, at: e.timeStamp, speed: 0 };
      setHeld(true);
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const f = from.current;
      if (!f) return;
      const out = side === "right" ? 1 : -1;
      const by = (e.clientX - f.x) * out;
      f.speed = ((e.clientX - f.last) * out) / Math.max(1, e.timeStamp - f.at);
      f.last = e.clientX;
      f.at = e.timeStamp;
      if (!f.resize) return setDrag(by > 0 ? by : 0);
      setWidth(Math.max(minWidth, Math.min(f.width - by, widest())));
      setDrag(Math.max(0, minWidth - f.width + by));
    },
    onPointerUp: () => {
      if (!from.current) return;
      const flung = drag > 16 && from.current.speed > 0.5;
      if (drag > 90 || flung) onClose();
      else {
        if (from.current.resize) kept.current = width;
        setDrag(0);
      }
      from.current = null;
      setHeld(false);
    },
    onPointerCancel: () => {
      from.current = null;
      setHeld(false);
      setDrag(0);
    },
  });
  const nudge = (e: KeyboardEvent) => {
    const wider = side === "right" ? "ArrowLeft" : "ArrowRight";
    const narrower = side === "right" ? "ArrowRight" : "ArrowLeft";
    const next = { [wider]: width + 24, [narrower]: width - 24, Home: minWidth, End: maxWidth }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    kept.current = Math.max(minWidth, Math.min(next, widest()));
    setWidth(kept.current);
  };
  const step = (direction: string, go?: () => void) => () => {
    if (!go) return;
    setWay(direction);
    go();
  };
  const icon = (d: string) => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );

  return (
    <dialog
      ref={panel}
      tabIndex={-1}
      aria-labelledby={id}
      className={`forme-panel ${className}`}
      data-side={side}
      data-contained={contained || undefined}
      data-full={full || undefined}
      data-held={held || undefined}
      data-nav={nav || undefined}
      style={{ "--forme-panel-width": `${width}px`, translate: open && drag ? `${side === "right" ? drag : -drag}px` : undefined } as CSSProperties}
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => blocks && e.target === e.currentTarget && onClose()}
    >
      <div className="forme-panel-sheet">
        <header {...grab(false)}>
          {nav && (
            <>
              <button type="button" aria-label="Previous" aria-disabled={!onPrevious} onClick={step("up", onPrevious)}>
                {icon("m6 14.500 6-6 6 6")}
              </button>
              <button type="button" aria-label="Next" aria-disabled={!onNext} onClick={step("down", onNext)}>
                {icon("m6 9.500 6 6 6-6")}
              </button>
            </>
          )}
          <h2 id={id} aria-live="polite">
            {title}
          </h2>
          <button type="button" className="forme-panel-close" aria-label="Close" onClick={onClose}>
            {icon("m7 7 10 10M17 7 7 17")}
          </button>
        </header>
        <div key={title} className="forme-panel-body" data-way={way}>
          {children}
        </div>
      </div>
      <div
        className="forme-panel-edge"
        {...(full
          ? { "aria-hidden": true }
          : { role: "separator", tabIndex: 0, "aria-orientation": "vertical", "aria-label": "Panel width", "aria-valuenow": Math.round(width), "aria-valuemin": minWidth, "aria-valuemax": maxWidth })}
        onKeyDown={nudge}
        {...grab(true)}
      />
    </dialog>
  );
}
