"use client";
import type { ReactElement, ReactNode } from "react";
import { cloneElement, isValidElement, useEffect, useId, useRef, useState } from "react";
import "./tooltip.css";

// One label at a time, page-wide. The next one starts from where the last one stands.
let up: { node: HTMLElement; close: (cut?: boolean) => void } | null = null;
let closedAt = -Infinity;

/** A small label for a control, on hover or keyboard focus. Move along a row and one label glides from button to button. */
export function Tooltip({
  content,
  children,
  side = "top",
  delay = 350,
  shortcut,
}: {
  content: ReactNode;
  children: ReactElement<{ "aria-describedby"?: string }>;
  /** Where it goes when there is room. It flips when there isn't. */
  side?: "top" | "bottom";
  delay?: number;
  /** Keys that do the same thing, such as "E" or "⌘ S". Shown as keycaps. */
  shortcut?: string;
}) {
  const id = useId();
  const root = useRef<HTMLSpanElement>(null);
  const bubble = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [open, setOpen] = useState(false);

  const place = () => {
    const b = bubble.current!;
    const a = (root.current!.firstElementChild ?? root.current!).getBoundingClientRect();
    const box = b.getBoundingClientRect();
    const zoom = box.width / b.offsetWidth || 1; // The page may be using CSS zoom.
    const gap = 11 * zoom;
    const above = side === "top" ? a.top - box.height - gap > 6 : a.bottom + box.height + gap > innerHeight - 6;
    const middle = a.left + a.width / 2;
    const left = Math.max(8, Math.min(document.documentElement.clientWidth - box.width - 8, middle - box.width / 2));
    b.dataset.side = above ? "top" : "bottom";
    b.style.left = `${left / zoom}px`;
    b.style.top = `${(above ? a.top - box.height - gap : a.bottom + gap) / zoom}px`;
    b.style.setProperty("--forme-tooltip-beak", `${Math.max(14, Math.min(b.offsetWidth - 14, (middle - left) / zoom))}px`);
    return zoom;
  };
  const close = (cut = false) => {
    clearTimeout(timer.current);
    const b = bubble.current;
    if (!b?.matches(":popover-open")) return;
    b.toggleAttribute("data-cut", cut);
    b.hidePopover();
    if (up?.node === b) up = null;
    closedAt = performance.now();
    setOpen(false);
  };
  const show = () => {
    const b = bubble.current!;
    if (b.matches(":popover-open")) return;
    const was = up?.node.getBoundingClientRect();
    up?.close(true);
    b.toggleAttribute("data-cut", !!was);
    b.showPopover();
    const zoom = place();
    up = { node: b, close };
    setOpen(true);
    if (!was || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const now = b.getBoundingClientRect();
    const x = (was.left + was.width / 2 - now.left - now.width / 2) / zoom;
    const y = (was.top - now.top) / zoom;
    b.animate([{ translate: `${x}px ${y}px` }, { translate: "0 0" }], { duration: 300, easing: "cubic-bezier(0.3, 1.2, 0.4, 1)" });
  };
  const soon = (wait: number, then: () => void) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(then, wait);
  };
  useEffect(() => () => {
    clearTimeout(timer.current);
    if (up?.node === bubble.current) up = null;
  }, []);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", key);
    addEventListener("scroll", place, true);
    addEventListener("resize", place);
    return () => {
      document.removeEventListener("keydown", key);
      removeEventListener("scroll", place, true);
      removeEventListener("resize", place);
    };
    // Both read refs and the latest side; re-subscribing on every render would gain nothing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, side]);
  return (
    <span
      ref={root}
      className="forme-tooltip"
      onPointerEnter={() => soon(up || performance.now() - closedAt < 400 ? 0 : delay, show)}
      // A short grace, so the pointer can cross onto the label or over to the next button.
      onPointerLeave={() => soon(140, close)}
      onFocus={(e) => e.target.matches(":focus-visible") && soon(0, show)}
      onBlur={() => close()}
      onClick={() => close()}
      // The first Escape is for the label, not for a dialog it may be sitting in.
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        e.preventDefault();
        e.stopPropagation();
        close();
      }}
    >
      {isValidElement(children)
        ? cloneElement(children, { "aria-describedby": [children.props["aria-describedby"], id].filter(Boolean).join(" ") })
        : children}
      <span ref={bubble} role="tooltip" id={id} popover="manual" className="forme-tooltip-bubble">
        {content}
        {shortcut && shortcut.split(" ").map((key, i) => <kbd key={i}>{key}</kbd>)}
      </span>
    </span>
  );
}
