"use client";
import type { ButtonHTMLAttributes, PointerEvent } from "react";
import "./ink-button.css";

/** Ink floods in from the edge you enter and drains toward the edge you leave. */
export function InkButton({ children, className = "", type = "button", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  const place = (e: PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--forme-ink-x", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--forme-ink-y", `${e.clientY - r.top}px`);
  };
  return (
    <button
      {...props}
      type={type}
      className={`forme-ink ${className}`}
      onPointerEnter={(e) => {
        place(e);
        props.onPointerEnter?.(e);
      }}
      onPointerLeave={(e) => {
        place(e);
        props.onPointerLeave?.(e);
      }}
    >
      <span className="forme-ink-blot" aria-hidden="true" />
      <span className="forme-ink-label">{children}</span>
    </button>
  );
}
