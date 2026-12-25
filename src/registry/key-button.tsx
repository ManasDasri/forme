"use client";
import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from "react";
import "./key-button.css";

/** A keyboard keycap that travels when pressed. Any color; the sides are mixed from it. */
export function KeyButton({
  children,
  legend,
  color = "#eceef0",
  ink = "#17181b",
  className = "",
  type = "button",
  style,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { legend?: ReactNode; color?: string; ink?: string }) {
  return (
    <button
      {...props}
      type={type}
      className={`forme-key ${className}`}
      style={{ "--forme-key": color, "--forme-key-ink": ink, ...style } as CSSProperties}
    >
      <span className="forme-key-cap">
        {legend && <kbd>{legend}</kbd>}
        <span>{children}</span>
      </span>
    </button>
  );
}
