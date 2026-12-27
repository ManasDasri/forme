"use client";
import type { ReactNode } from "react";
import { useEffect, useId, useRef, useState } from "react";
import "./accordion.css";

export interface AccordionItem {
  id: string;
  title: ReactNode;
  content: ReactNode;
}
const scroller = (node: HTMLElement) => {
  for (let el = node.parentElement; el && el !== document.body; el = el.parentElement)
    if (/auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight) return el;
  return document.scrollingElement;
};
/** Questions on one solid block. Open one and it comes away from the rest, while the row you pressed stays under your finger. */
export function Accordion({
  items,
  multiple = false,
  defaultOpen = [],
  className = "",
}: {
  items: AccordionItem[];
  /** Let several stay open at once. */
  multiple?: boolean;
  defaultOpen?: string[];
  className?: string;
}) {
  const base = useId();
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<string[]>(defaultOpen);
  const letGo = useRef(() => {});
  useEffect(() => () => letGo.current(), []);
  // When an answer above folds away, everything below would slide up from under the pointer.
  // Scrolling by the same amount, frame by frame, holds the pressed row where it was.
  const hold = (row: HTMLElement) => {
    letGo.current();
    const box = scroller(row);
    const top = row.getBoundingClientRect().top;
    const watch = new ResizeObserver(() => {
      box?.scrollBy({ top: row.getBoundingClientRect().top - top, behavior: "instant" });
    });
    watch.observe(root.current!);
    for (const panel of root.current!.querySelectorAll(".forme-accordion-panel")) watch.observe(panel);
    const timer = setTimeout(() => letGo.current(), 600);
    // The visitor scrolling is a better reason to move than ours.
    const stop = () => letGo.current();
    addEventListener("wheel", stop, { passive: true });
    addEventListener("touchmove", stop, { passive: true });
    letGo.current = () => {
      watch.disconnect();
      clearTimeout(timer);
      removeEventListener("wheel", stop);
      removeEventListener("touchmove", stop);
      letGo.current = () => {};
    };
  };
  const toggle = (i: number, row: HTMLElement) => {
    const { id } = items[i];
    const closing = open.includes(id);
    if (!closing && !multiple && items.slice(0, i).some((item) => open.includes(item.id))) hold(row);
    setOpen(closing ? open.filter((x) => x !== id) : multiple ? [...open, id] : [id]);
  };
  return (
    <div ref={root} className={`forme-accordion ${className}`}>
      {items.map((item, i) => {
        const isOpen = open.includes(item.id);
        return (
          <div key={item.id} className="forme-accordion-item" data-open={isOpen || undefined}>
            <h3>
              <button
                type="button"
                id={`${base}-${item.id}-trigger`}
                aria-expanded={isOpen}
                aria-controls={`${base}-${item.id}-panel`}
                onClick={(e) => toggle(i, e.currentTarget)}
              >
                <span>{item.title}</span>
                <i aria-hidden="true" />
              </button>
            </h3>
            <div
              id={`${base}-${item.id}-panel`}
              role="region"
              aria-labelledby={`${base}-${item.id}-trigger`}
              className="forme-accordion-panel"
              inert={!isOpen}
            >
              <div className="forme-accordion-fold">
                <div className="forme-accordion-inner">{item.content}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
