"use client";
import { useState } from "react";
import "./theme-toggle.css";

/** A small sky: the sun crosses, turns into a cratered moon, and the stars come out. */
export function ThemeToggle({
  dark,
  defaultDark = false,
  onChange,
  label = "Dark mode",
  className = "",
}: {
  dark?: boolean;
  defaultDark?: boolean;
  onChange?: (dark: boolean) => void;
  label?: string;
  className?: string;
}) {
  const [own, setOwn] = useState(defaultDark);
  const on = dark ?? own;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      className={`forme-sky ${className}`}
      onClick={() => {
        setOwn(!on);
        onChange?.(!on);
      }}
    >
      <svg className="forme-sky-stars" viewBox="0 0 60 40" aria-hidden="true">
        {[
          [8, 9, 1.1],
          [20, 6, 0.8],
          [15, 20, 1.3],
          [30, 14, 0.9],
          [7, 31, 0.8],
          [25, 31, 1.1],
          [40, 24, 0.7],
          [42, 7, 1.2],
        ].map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
        ))}
      </svg>
      <span className="forme-sky-clouds" aria-hidden="true" />
      <span className="forme-sky-orb" aria-hidden="true">
        <span className="forme-sky-moon" />
      </span>
    </button>
  );
}
