"use client";
import type { CSSProperties } from "react";
import { useId, useState } from "react";
import "./star-rating.css";

/** Five radios drawn as stars. They fill in a wave up to the one you pick. */
export function StarRating({
  label,
  count = 5,
  value,
  defaultValue = 0,
  onChange,
  names = ["Poor", "Fair", "Good", "Great", "Outstanding"],
  className = "",
}: {
  label: string;
  count?: number;
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  names?: string[];
  className?: string;
}) {
  const name = useId();
  const [own, setOwn] = useState(defaultValue);
  const [hover, setHover] = useState(0);
  const chosen = value ?? own;
  const shown = hover || chosen;
  return (
    <fieldset className={`forme-stars ${className}`} onPointerLeave={() => setHover(0)}>
      <legend>{label}</legend>
      <div>
        {Array.from({ length: count }, (_, i) => i + 1).map((n) => (
          <label
            key={n}
            data-on={n <= shown || undefined}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHover(n)}
            style={{ "--forme-stars-i": n } as CSSProperties}
          >
            <input
              type="radio"
              name={name}
              value={n}
              checked={n === chosen}
              aria-label={`${n} of ${count}${names[n - 1] ? `, ${names[n - 1]}` : ""}`}
              onChange={() => {
                setOwn(n);
                onChange?.(n);
              }}
            />
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2.8c.5 0 .9.3 1.1.7l2.3 4.8 5.2.7c1 .1 1.4 1.4.7 2.1l-3.8 3.6 1 5.2c.1 1-.9 1.8-1.8 1.3L12 18.7l-4.7 2.5c-.9.5-1.9-.3-1.8-1.3l1-5.2-3.8-3.6c-.7-.7-.3-2 .7-2.1l5.2-.7 2.3-4.8c.2-.4.6-.7 1.1-.7Z" />
            </svg>
          </label>
        ))}
      </div>
      <p aria-hidden="true">{names[shown - 1] || "\u00a0"}</p>
    </fieldset>
  );
}
