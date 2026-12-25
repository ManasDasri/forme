"use client";
import type { CSSProperties } from "react";
import { useState } from "react";
import "./like-button.css";

/** A heart that pops and throws sparks when liked, with a count that rolls. */
export function LikeButton({
  count = 0,
  liked,
  defaultLiked = false,
  onChange,
  label = "Like",
  className = "",
}: {
  count?: number;
  liked?: boolean;
  defaultLiked?: boolean;
  onChange?: (liked: boolean) => void;
  label?: string;
  className?: string;
}) {
  const [own, setOwn] = useState(defaultLiked);
  const [touched, setTouched] = useState(false);
  const on = liked ?? own;
  const format = (n: number) => n.toLocaleString("en-US");
  return (
    <button
      type="button"
      className={`forme-like ${className}`}
      aria-pressed={on}
      aria-label={`${label}, ${format(count + (on ? 1 : 0))}`}
      data-touched={touched || undefined}
      onClick={() => {
        setTouched(true);
        setOwn(!on);
        onChange?.(!on);
      }}
    >
      <span className="forme-like-heart" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M12 20.6C5.6 16.3 2.8 12.9 2.8 9.1c0-2.9 2.2-5 4.9-5 1.7 0 3.3.9 4.3 2.4 1-1.5 2.6-2.4 4.3-2.4 2.7 0 4.9 2.1 4.9 5 0 3.8-2.8 7.2-9.2 11.5Z" />
        </svg>
        {Array.from({ length: 9 }, (_, i) => (
          <i key={i} style={{ "--forme-like-angle": `${i * 40 + 12}deg`, "--forme-like-far": i % 2 ? "26px" : "34px" } as CSSProperties} />
        ))}
      </span>
      <span className="forme-like-count" aria-hidden="true">
        <span>{format(count)}</span>
        <span>{format(count + 1)}</span>
      </span>
    </button>
  );
}
