"use client";
import type { ReactElement, ReactNode } from "react";
import { cloneElement, useEffect, useId, useRef, useState } from "react";
import "./popover.css";

/** A small panel that keeps pointing at its button while the page moves. What you typed is still there if you close it by accident. */
export function Popover({
  trigger,
  label,
  children,
  side = "bottom",
  onOpenChange,
  className = "",
}: {
  /** Your own button. It must pass its props on to a real button. */
  trigger: ReactElement<Record<string, unknown>>;
  /** Names the panel for screen readers. */
  label: string;
  /** Anything. Pass a function to get a `close` you can call when the job is done. */
  children: ReactNode | ((close: () => void) => ReactNode);
  /** Where it prefers to be. It moves to the other side when there is no room. */
  side?: "top" | "bottom";
  onOpenChange?: (open: boolean) => void;
  className?: string;
}) {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const button = () => document.querySelector<HTMLElement>(`[popovertarget="${id}"]`);
  const close = () => panel.current?.matches(":popover-open") && panel.current.hidePopover();

  useEffect(() => {
    const node = panel.current!;
    const place = () => {
      const b = document.querySelector(`[popovertarget="${id}"]`)?.getBoundingClientRect();
      if (!b || !node.matches(":popover-open")) return;
      if (b.bottom < 0 || b.top > innerHeight) return node.hidePopover();
      const wide = document.documentElement.clientWidth;
      const w = node.offsetWidth;
      const h = (node.lastElementChild as HTMLElement).scrollHeight;
      const above = b.top - 22;
      const below = innerHeight - b.bottom - 22;
      const up = side === "top" ? h <= above || above > below : h > below && above > below;
      const room = Math.max(120, up ? above : below);
      const center = b.left + b.width / 2;
      const x = Math.max(8, Math.min(center - w / 2, wide - w - 8));
      node.dataset.side = up ? "top" : "bottom";
      node.style.cssText = `left:${x}px;top:${up ? b.top - 14 - Math.min(h, room) : b.bottom + 14}px;--forme-popover-room:${room}px;--forme-popover-at:${Math.max(32, Math.min(center - x, w - 32))}px`;
    };
    // Fires after layout and before paint, so the panel is never seen in the wrong place.
    const size = new ResizeObserver(place);
    size.observe(node);
    if (open) {
      place();
      const first = node.querySelector<HTMLElement>("input:not([type=hidden]), select, textarea, button, a[href]");
      // On a touch screen, leave the keyboard down until someone asks for it.
      (matchMedia("(pointer: coarse)").matches || !first ? node : first).focus({ preventScroll: true });
      addEventListener("scroll", place, { capture: true, passive: true });
      addEventListener("resize", place);
    }
    return () => {
      size.disconnect();
      removeEventListener("scroll", place, { capture: true });
      removeEventListener("resize", place);
    };
  }, [id, side, open]);

  return (
    <>
      {cloneElement(trigger, { popoverTarget: id, "aria-haspopup": "dialog" })}
      <div
        ref={panel}
        id={id}
        popover="auto"
        role="dialog"
        tabIndex={-1}
        aria-label={label}
        className={`forme-popover ${className}`}
        onBeforeToggle={(e) => {
          if (e.target === panel.current && e.newState === "closed" && panel.current.contains(document.activeElement)) button()?.focus({ preventScroll: true });
        }}
        onToggle={(e) => {
          if (e.target !== panel.current) return;
          setOpen(e.newState === "open");
          onOpenChange?.(e.newState === "open");
        }}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          e.preventDefault();
          e.stopPropagation();
          close();
        }}
        onBlur={(e) => {
          const to = e.relatedTarget;
          if (to && !panel.current!.contains(to) && to !== button()) close();
        }}
      >
        <svg viewBox="0 0 28 12" aria-hidden="true">
          <path d="M0 12.500C6 12.500 8.500 8 11 3.800 12.300 1.600 15.700 1.600 17 3.800 19.500 8 22 12.500 28 12.500Z" />
        </svg>
        <div className="forme-popover-body">{typeof children === "function" ? children(close) : children}</div>
      </div>
    </>
  );
}
