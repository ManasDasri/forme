"use client";
import type { ButtonHTMLAttributes } from "react";
import { useRef } from "react";
import "./ink-button.css";

/** Ink floods in from the edge you enter and drains toward the edge you leave. The label turns exactly where the ink is. */
export function InkButton({ children, className = "", type = "button", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  const full = useRef(1);
  // Moving the source while the ink is part way would make it jump, so it only moves when empty or full.
  const place = (node: HTMLElement, wanted: "empty" | "full", x?: number, y?: number) => {
    const r = node.getBoundingClientRect();
    const spread = parseFloat(getComputedStyle(node).getPropertyValue("--forme-ink-spread")) || 0;
    if (wanted === "empty" ? spread > full.current * 0.03 : spread < full.current * 0.97) return;
    full.current = Math.hypot(node.offsetWidth, node.offsetHeight);
    // offsetWidth ignores zoom and transforms; the pointer does not.
    const scale = r.width / node.offsetWidth || 1;
    node.style.setProperty("--forme-ink-full", `${full.current}px`);
    node.style.setProperty("--forme-ink-x", x === undefined ? "50%" : `${(x - r.left) / scale}px`);
    node.style.setProperty("--forme-ink-y", y === undefined ? "50%" : `${(y - r.top) / scale}px`);
  };
  return (
    <button
      {...props}
      type={type}
      className={`forme-ink ${className}`}
      onPointerEnter={(e) => {
        place(e.currentTarget, "empty", e.clientX, e.clientY);
        props.onPointerEnter?.(e);
      }}
      onPointerLeave={(e) => {
        place(e.currentTarget, "full", e.clientX, e.clientY);
        props.onPointerLeave?.(e);
      }}
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) place(e.currentTarget, "empty");
        props.onFocus?.(e);
      }}
    >
      <span className="forme-ink-label">{children}</span>
      <span className="forme-ink-flood" aria-hidden="true">
        {children}
      </span>
    </button>
  );
}
